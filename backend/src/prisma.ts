import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@prisma/client';
import dotenv from "dotenv";
dotenv.config();
const adapter = new PrismaMariaDb({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),
  ssl : {
    ca : String(process.env.CA),
    rejectUnauthorized: true,
  }
});

const prisma = new PrismaClient({ adapter });

export default prisma;
