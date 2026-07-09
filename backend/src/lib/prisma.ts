// cliente unico de prisma para no abrir una conexion nueva en cada request
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
