import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const cars = sqliteTable("cars", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(), // marca (ex: Toyota)
  model: text("model").notNull(), // modelo (ex: Corolla)
  price: integer("price").notNull(), // em meticais
  image: text("image").notNull(),
  description: text("description").notNull(),
  year: text("year"),
  transmission: text("transmission"), // Automático | Manual
  mileage: text("mileage"),
  fuel: text("fuel"), // Gasolina | Diesel | Híbrido | Elétrico
  status: text("status").notNull().default("disponivel"), // disponivel | reservado | vendido
  isPopular: integer("is_popular", { mode: "boolean" }).default(false),
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
});

export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  carId: integer("car_id"), // carro pelo qual a pessoa se interessou (opcional)
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  message: text("message").notNull(),
  status: text("status").default("new"), // new | contacting | closed
  createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
});

export type Car = typeof cars.$inferSelect;
export type NewCar = typeof cars.$inferInsert;
export type Lead = typeof leads.$inferSelect;
