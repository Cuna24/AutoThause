import type { CarInput, LeadInput } from "@shared/validation";

/* ---------------------------------------------------------------- Contactos */

export const CONTACT = {
  whatsapp: "258825795422", // formato internacional, sem + nem espaços
  phoneDisplay: "+258 82 579 5422",
  email: "thause2001@gmail.com",
};

/** Link do WhatsApp com mensagem já escrita. */
export function whatsappLink(message?: string) {
  const base = `https://wa.me/${CONTACT.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function carWhatsappMessage(car: Pick<Car, "name" | "model" | "year" | "price">) {
  return `Olá! Tenho interesse no ${car.name} ${car.model}${car.year ? ` (${car.year})` : ""} de ${formatPrice(car.price)}. Ainda está disponível?`;
}

export function formatPrice(price: number) {
  return `${price.toLocaleString("pt-MZ")} MT`;
}

/* ---------------------------------------------------------------- Tipos */

export type CarStatus = "disponivel" | "reservado" | "vendido";
export type LeadStatus = "new" | "contacting" | "closed";

export interface Car {
  id: number;
  name: string;
  model: string;
  price: number;
  image: string;
  description: string;
  year: string | null;
  transmission: string | null;
  mileage: string | null;
  fuel: string | null;
  status: CarStatus;
  isPopular: boolean | null;
  createdAt: string | null;
}

export interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: LeadStatus;
  createdAt: string | null;
  carId: number | null;
  carName: string | null;
}

export interface Stats {
  cars: { total: number; available: number; sold: number };
  leads: { total: number; new: number };
}

/* ---------------------------------------------------------------- Pedidos */

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const isForm = options.body instanceof FormData;
  const res = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: isForm ? options.headers : { "Content-Type": "application/json", ...options.headers },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || "Ocorreu um erro. Tenta novamente.", res.status);
  return data as T;
}

const json = (body: unknown) => JSON.stringify(body);

export const api = {
  // Público
  getCars: () => request<Car[]>("/api/cars"),
  getCar: (id: number) => request<Car>(`/api/cars/${id}`),
  sendLead: (lead: LeadInput) => request<{ success: true }>("/api/leads", { method: "POST", body: json(lead) }),

  // Admin
  me: () => request<{ loggedIn: boolean }>("/api/admin/me"),
  login: (password: string) => request("/api/admin/login", { method: "POST", body: json({ password }) }),
  logout: () => request("/api/admin/logout", { method: "POST" }),
  stats: () => request<Stats>("/api/admin/stats"),

  uploadImage: (file: File) => {
    const form = new FormData();
    form.append("image", file);
    return request<{ url: string }>("/api/admin/upload", { method: "POST", body: form });
  },
  createCar: (car: CarInput) => request<Car>("/api/admin/cars", { method: "POST", body: json(car) }),
  updateCar: (id: number, car: CarInput) => request<Car>(`/api/admin/cars/${id}`, { method: "PUT", body: json(car) }),
  deleteCar: (id: number) => request(`/api/admin/cars/${id}`, { method: "DELETE" }),

  getLeads: () => request<Lead[]>("/api/admin/leads"),
  setLeadStatus: (id: number, status: LeadStatus) =>
    request<Lead>(`/api/admin/leads/${id}`, { method: "PATCH", body: json({ status }) }),
  deleteLead: (id: number) => request(`/api/admin/leads/${id}`, { method: "DELETE" }),
};
