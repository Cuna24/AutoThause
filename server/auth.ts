import crypto from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { COOKIE_NAME } from "@shared/const";

/*
 * Autenticação simples para um único administrador.
 * A password vem do .env (ADMIN_PASSWORD). Depois do login, o browser
 * recebe um cookie httpOnly assinado com SESSION_SECRET, válido 7 dias.
 */

const SESSION_DAYS = 7;

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
if (!process.env.ADMIN_PASSWORD) {
  console.warn(
    "[auth] ADMIN_PASSWORD não está definido no .env; a usar 'admin123'. Muda isto antes de pôr o site online!",
  );
}

// Se não houver SESSION_SECRET, gera um aleatório (as sessões terminam quando o servidor reinicia)
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

function sign(value: string) {
  return crypto.createHmac("sha256", SECRET).update(value).digest("hex");
}

function safeEqual(a: string, b: string) {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

// Online, nunca aceitar a password por defeito
const LOGIN_DISABLED = process.env.NODE_ENV === "production" && !process.env.ADMIN_PASSWORD;
if (LOGIN_DISABLED) {
  console.error("[auth] Login do admin DESATIVADO: define ADMIN_PASSWORD nas variáveis de ambiente.");
}

export function checkPassword(password: string) {
  if (LOGIN_DISABLED) return false;
  return safeEqual(password, ADMIN_PASSWORD);
}

function readCookie(req: Request, name: string) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

export function createSession(req: Request, res: Response) {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const token = `${expires}.${sign(String(expires))}`;
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: req.secure, // só exige HTTPS quando o site está a ser servido em HTTPS
    expires: new Date(expires),
    path: "/",
  });
}

export function destroySession(res: Response) {
  res.clearCookie(COOKIE_NAME, { path: "/" });
}

export function isLoggedIn(req: Request) {
  const token = readCookie(req, COOKIE_NAME);
  if (!token) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature) return false;
  if (!safeEqual(signature, sign(expires))) return false;
  return Number(expires) > Date.now();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!isLoggedIn(req)) {
    return res.status(401).json({ error: "Sessão expirada. Faz login novamente." });
  }
  next();
}

// Limita tentativas de login: 5 falhas por IP a cada 15 minutos
const attempts = new Map<string, { count: number; until: number }>();

export function loginBlocked(ip: string) {
  const a = attempts.get(ip);
  return !!a && a.count >= 5 && a.until > Date.now();
}

export function registerFailedLogin(ip: string) {
  const now = Date.now();
  const a = attempts.get(ip);
  if (!a || a.until < now) attempts.set(ip, { count: 1, until: now + 15 * 60 * 1000 });
  else a.count++;
}

export function clearFailedLogins(ip: string) {
  attempts.delete(ip);
}
