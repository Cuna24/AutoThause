import "dotenv/config";
import express, { type Request, type Response, type NextFunction } from "express";
import { createServer } from "http";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { desc, eq, sql } from "drizzle-orm";
import { db, ensureSchema } from "./db";
import { cars, leads } from "./schema";
import {
  checkPassword,
  clearFailedLogins,
  createSession,
  destroySession,
  isLoggedIn,
  loginBlocked,
  registerFailedLogin,
  requireAdmin,
} from "./auth";
import { carInput, leadInput, leadStatusInput } from "@shared/validation";
import type { ZodType } from "zod";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Pasta onde ficam as fotos enviadas pelo painel de admin
const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOADS_DIR,
    filename: (_req, file, cb) => {
      const ext = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" }[file.mimetype] || "";
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) cb(null, true);
    else cb(new Error("Só são aceites imagens JPG, PNG ou WEBP"));
  },
});

/** Valida o body com um schema zod; devolve os dados ou responde 400. */
function parse<T>(schema: ZodType<T>, body: unknown, res: Response): T | undefined {
  const result = schema.safeParse(body);
  if (!result.success) {
    res.status(400).json({ error: result.error.issues[0]?.message || "Dados inválidos" });
    return undefined;
  }
  return result.data;
}

function parseId(req: Request) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : undefined;
}

// Se CLOUDINARY_URL estiver definido (site online), as fotos vão para o Cloudinary.
// Caso contrário (no teu computador), ficam na pasta uploads/.
const useCloudinary = !!process.env.CLOUDINARY_URL;
const CLOUDINARY_FOLDER = "thause";

/** Apaga uma foto enviada pelo admin (pasta uploads ou Cloudinary). */
function deleteUploadedImage(image: string | null | undefined) {
  if (!image) return;
  if (image.startsWith("/uploads/")) {
    const file = path.join(UPLOADS_DIR, path.basename(image));
    fs.promises.unlink(file).catch(() => {});
    return;
  }
  // Ex: https://res.cloudinary.com/<conta>/image/upload/v123/thause/abc.jpg -> thause/abc
  const match = image.match(/res\.cloudinary\.com\/.+\/upload\/(?:v\d+\/)?(thause\/[^.]+)/);
  if (useCloudinary && match) {
    cloudinary.uploader.destroy(match[1]).catch(() => {});
  }
}

/** Envolve rotas async para que os erros vão para o handler de erros. */
const wrap =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

async function startServer() {
  await ensureSchema();

  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "1mb" }));

  // ------------------------------------------------------------------ API pública

  // Lista de carros
  app.get(
    "/api/cars",
    wrap(async (_req, res) => {
      const allCars = await db.select().from(cars).orderBy(desc(cars.isPopular), desc(cars.createdAt));
      res.json(allCars);
    }),
  );

  // Detalhe de um carro
  app.get(
    "/api/cars/:id",
    wrap(async (req, res) => {
      const id = parseId(req);
      if (!id) return res.status(404).json({ error: "Carro não encontrado" });
      const [car] = await db.select().from(cars).where(eq(cars.id, id));
      if (!car) return res.status(404).json({ error: "Carro não encontrado" });
      res.json(car);
    }),
  );

  // Formulário de contacto / interesse num carro
  app.post(
    "/api/leads",
    wrap(async (req, res) => {
      const data = parse(leadInput, req.body, res);
      if (!data) return;
      await db.insert(leads).values({
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        message: data.message,
        carId: data.carId || null,
      });
      res.status(201).json({ success: true });
    }),
  );

  // ------------------------------------------------------------------ Autenticação

  app.post("/api/admin/login", (req, res) => {
    const ip = req.ip || "unknown";
    if (loginBlocked(ip)) {
      return res.status(429).json({ error: "Demasiadas tentativas. Tenta novamente daqui a 15 minutos." });
    }
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!checkPassword(password)) {
      registerFailedLogin(ip);
      return res.status(401).json({ error: "Password errada" });
    }
    clearFailedLogins(ip);
    createSession(req, res);
    res.json({ success: true });
  });

  app.post("/api/admin/logout", (_req, res) => {
    destroySession(res);
    res.json({ success: true });
  });

  app.get("/api/admin/me", (req, res) => {
    res.json({ loggedIn: isLoggedIn(req) });
  });

  // ------------------------------------------------------------------ API do admin
  const admin = express.Router();
  admin.use(requireAdmin);

  // Números para o topo do painel
  admin.get(
    "/stats",
    wrap(async (_req, res) => {
      const [carStats] = await db
        .select({
          total: sql<number>`count(*)`,
          available: sql<number>`coalesce(sum(case when ${cars.status} = 'disponivel' then 1 else 0 end), 0)`,
          sold: sql<number>`coalesce(sum(case when ${cars.status} = 'vendido' then 1 else 0 end), 0)`,
        })
        .from(cars);
      const [leadStats] = await db
        .select({
          total: sql<number>`count(*)`,
          new: sql<number>`coalesce(sum(case when ${leads.status} = 'new' then 1 else 0 end), 0)`,
        })
        .from(leads);
      res.json({ cars: carStats, leads: leadStats });
    }),
  );

  // Upload de uma foto -> devolve o URL
  admin.post("/upload", (req, res) => {
    upload.single("image")(req, res, (err: unknown) => {
      if (err) {
        const message =
          err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE"
            ? "A imagem é demasiado grande (máximo 5 MB)"
            : err instanceof Error
              ? err.message
              : "Erro no upload";
        return res.status(400).json({ error: message });
      }
      if (!req.file) return res.status(400).json({ error: "Nenhuma imagem enviada" });
      if (!useCloudinary) {
        return res.status(201).json({ url: `/uploads/${req.file.filename}` });
      }
      const localPath = req.file.path;
      cloudinary.uploader
        .upload(localPath, { folder: CLOUDINARY_FOLDER })
        .then((result) => res.status(201).json({ url: result.secure_url }))
        .catch((e) => {
          console.error("Erro no Cloudinary:", e);
          res.status(500).json({ error: "Não foi possível guardar a foto" });
        })
        .finally(() => fs.promises.unlink(localPath).catch(() => {}));
    });
  });

  // Criar carro
  admin.post(
    "/cars",
    wrap(async (req, res) => {
      const data = parse(carInput, req.body, res);
      if (!data) return;
      const [car] = await db.insert(cars).values(data).returning();
      res.status(201).json(car);
    }),
  );

  // Editar carro
  admin.put(
    "/cars/:id",
    wrap(async (req, res) => {
      const id = parseId(req);
      if (!id) return res.status(404).json({ error: "Carro não encontrado" });
      const data = parse(carInput, req.body, res);
      if (!data) return;
      const [old] = await db.select().from(cars).where(eq(cars.id, id));
      if (!old) return res.status(404).json({ error: "Carro não encontrado" });
      const [car] = await db.update(cars).set(data).where(eq(cars.id, id)).returning();
      if (old.image !== car.image) deleteUploadedImage(old.image);
      res.json(car);
    }),
  );

  // Apagar carro
  admin.delete(
    "/cars/:id",
    wrap(async (req, res) => {
      const id = parseId(req);
      if (!id) return res.status(404).json({ error: "Carro não encontrado" });
      const [car] = await db.delete(cars).where(eq(cars.id, id)).returning();
      if (!car) return res.status(404).json({ error: "Carro não encontrado" });
      deleteUploadedImage(car.image);
      res.json({ success: true });
    }),
  );

  // Mensagens recebidas (com o nome do carro, se houver)
  admin.get(
    "/leads",
    wrap(async (_req, res) => {
      const rows = await db
        .select({
          id: leads.id,
          name: leads.name,
          email: leads.email,
          phone: leads.phone,
          message: leads.message,
          status: leads.status,
          createdAt: leads.createdAt,
          carId: leads.carId,
          carName: sql<string | null>`${cars.name} || ' ' || ${cars.model}`,
        })
        .from(leads)
        .leftJoin(cars, eq(cars.id, leads.carId))
        .orderBy(desc(leads.createdAt), desc(leads.id));
      res.json(rows);
    }),
  );

  // Mudar estado de uma mensagem
  admin.patch(
    "/leads/:id",
    wrap(async (req, res) => {
      const id = parseId(req);
      if (!id) return res.status(404).json({ error: "Mensagem não encontrada" });
      const data = parse(leadStatusInput, req.body, res);
      if (!data) return;
      const [lead] = await db.update(leads).set({ status: data.status }).where(eq(leads.id, id)).returning();
      if (!lead) return res.status(404).json({ error: "Mensagem não encontrada" });
      res.json(lead);
    }),
  );

  // Apagar mensagem
  admin.delete(
    "/leads/:id",
    wrap(async (req, res) => {
      const id = parseId(req);
      if (!id) return res.status(404).json({ error: "Mensagem não encontrada" });
      await db.delete(leads).where(eq(leads.id, id));
      res.json({ success: true });
    }),
  );

  app.use("/api/admin", admin);

  // Rota de API inexistente
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Rota da API não encontrada" });
  });

  // Erros inesperados
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Erro interno do servidor" });
  });

  // ------------------------------------------------------------------ Ficheiros estáticos

  app.use("/uploads", express.static(UPLOADS_DIR, { maxAge: "7d" }));

  // Em produção, o Express serve também o site (pasta dist/public)
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  app.use(express.static(staticPath));
  app.get("*", (_req, res) => {
    const index = path.join(staticPath, "index.html");
    if (fs.existsSync(index)) return res.sendFile(index);
    res
      .status(404)
      .send("Frontend ainda não compilado. Em desenvolvimento abre http://localhost:3000 (npm run dev).");
  });

  const port = Number(process.env.PORT) || (process.env.NODE_ENV === "production" ? 3000 : 5000);
  createServer(app).listen(port, () => {
    console.log(`Servidor a correr em http://localhost:${port}/`);
    console.log(`Fotos: ${useCloudinary ? "Cloudinary" : "pasta uploads/"}`);
  });
}

startServer().catch((err) => {
  console.error("Falha ao arrancar o servidor:", err);
  process.exit(1);
});
