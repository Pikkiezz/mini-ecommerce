import { Elysia } from "elysia";
import { PrismaClient } from "@prisma/client";
import "dotenv/config"; 

const PORT = process.env.PORT || 3000;

const prisma = new PrismaClient();
const app = new Elysia()
  .get("/", () => "Hello World")
  .listen(PORT);

console.log(`Server is running on port ${PORT}`);