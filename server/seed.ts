import { sql } from "drizzle-orm";
import { db, ensureSchema } from "./db";
import { cars, type NewCar } from "./schema";

const CARS_DATA: NewCar[] = [
  {
    name: 'Toyota',
    model: 'Ractis',
    price: 850000,
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663583713762/Twz7i8d5mirM8XxsqcHB7C/toyota-ractis-showcase-h637Tw5x8aF2tArYZLsTaH.webp',
    description: 'Compacto versátil e econômico, perfeito para a cidade.',
    year: '2022',
    transmission: 'Automático',
    mileage: '45.000 km',
    fuel: 'Gasolina',
    isPopular: true,
  },
  {
    name: 'Toyota',
    model: 'Corolla',
    price: 1200000,
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663583713762/Twz7i8d5mirM8XxsqcHB7C/corolla-elegance-ntqaEPuBfarmnLWD2ivftR.webp',
    description: 'Sedan confiável com tecnologia moderna e conforto premium.',
    year: '2023',
    transmission: 'Automático',
    mileage: '25.000 km',
    fuel: 'Gasolina',
    isPopular: true,
  },
  {
    name: 'Toyota',
    model: 'Hilux',
    price: 1800000,
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663583713762/Twz7i8d5mirM8XxsqcHB7C/toyota-hilux-power-PGk6nCLFbNQNpGCvckeWUE.webp',
    description: 'Pickup robusta e poderosa para trabalho e aventura.',
    year: '2023',
    transmission: 'Manual',
    mileage: '15.000 km',
    fuel: 'Diesel',
    isPopular: false,
  },
  {
    name: 'Toyota',
    model: 'Yaris',
    price: 650000,
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663583713762/Twz7i8d5mirM8XxsqcHB7C/toyota-ractis-showcase-h637Tw5x8aF2tArYZLsTaH.webp',
    description: 'Hatchback dinâmico e eficiente para mobilidade urbana.',
    year: '2021',
    transmission: 'Automático',
    mileage: '60.000 km',
    fuel: 'Gasolina',
    isPopular: false,
  },
  {
    name: 'Toyota',
    model: 'Fortuner',
    price: 2100000,
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663583713762/Twz7i8d5mirM8XxsqcHB7C/toyota-hilux-power-PGk6nCLFbNQNpGCvckeWUE.webp',
    description: 'SUV de luxo com capacidade para 7 passageiros.',
    year: '2022',
    transmission: 'Automático',
    mileage: '35.000 km',
    fuel: 'Diesel',
    isPopular: false,
  },
  {
    name: 'Toyota',
    model: 'Prius',
    price: 1400000,
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663583713762/Twz7i8d5mirM8XxsqcHB7C/corolla-elegance-ntqaEPuBfarmnLWD2ivftR.webp',
    description: 'Híbrido ecológico e econômico para o futuro.',
    year: '2023',
    transmission: 'Automático',
    mileage: '10.000 km',
    fuel: 'Híbrido',
    isPopular: false,
  },
];

async function seed() {
  await ensureSchema();

  // Não duplica: só insere os carros de exemplo se a tabela estiver vazia
  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(cars);
  if (count > 0) {
    console.log(`A base de dados já tem ${count} carros. Nada a fazer.`);
    process.exit(0);
  }

  console.log("A inserir carros de exemplo...");
  await db.insert(cars).values(CARS_DATA);
  console.log(`${CARS_DATA.length} carros inseridos!`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed!");
  console.error(err);
  process.exit(1);
});
