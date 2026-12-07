import { z } from "zod";

/* Validação partilhada entre o servidor e o frontend */

export const CAR_STATUS = ["disponivel", "reservado", "vendido"] as const;
export const LEAD_STATUS = ["new", "contacting", "closed"] as const;

export const CAR_STATUS_LABEL: Record<(typeof CAR_STATUS)[number], string> = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
};

export const LEAD_STATUS_LABEL: Record<(typeof LEAD_STATUS)[number], string> = {
  new: "Novo",
  contacting: "Em contacto",
  closed: "Fechado",
};

const optionalText = z
  .string()
  .trim()
  .max(100)
  .optional()
  .nullable()
  .transform((v) => (v ? v : null));

export const carInput = z.object({
  name: z.string().trim().min(1, "Indica a marca").max(60),
  model: z.string().trim().min(1, "Indica o modelo").max(60),
  price: z.coerce.number().int("O preço tem de ser um número inteiro").positive("O preço tem de ser maior que 0"),
  image: z.string().trim().min(1, "Adiciona uma foto"),
  description: z.string().trim().min(1, "Escreve uma descrição").max(2000),
  year: optionalText,
  transmission: optionalText,
  mileage: optionalText,
  fuel: optionalText,
  status: z.enum(CAR_STATUS).default("disponivel"),
  isPopular: z.coerce.boolean().default(false),
});

export const leadInput = z.object({
  name: z.string().trim().min(2, "Indica o teu nome").max(100),
  email: z.string().trim().email("Email inválido").max(150),
  phone: z.string().trim().max(30).optional().nullable(),
  message: z.string().trim().min(5, "A mensagem é demasiado curta").max(2000),
  carId: z.coerce.number().int().positive().optional().nullable(),
});

export const leadStatusInput = z.object({
  status: z.enum(LEAD_STATUS),
});

export type CarInput = z.infer<typeof carInput>;
export type LeadInput = z.infer<typeof leadInput>;
