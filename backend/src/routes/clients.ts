// crud de clientes
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { clientSchema } from "../schemas/client.schema";

export const clientsRouter = Router();

clientsRouter.get("/", async (_req, res) => {
  const clients = await prisma.client.findMany({ orderBy: { name: "asc" } });
  res.json(clients);
});

clientsRouter.get("/:id", async (req, res) => {
  const client = await prisma.client.findUnique({ where: { id: Number(req.params.id) } });

  if (!client) {
    return res.status(404).json({ error: "cliente no encontrado" });
  }

  res.json(client);
});

clientsRouter.post("/", async (req, res) => {
  const parsed = clientSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const client = await prisma.client.create({ data: parsed.data });
  res.status(201).json(client);
});

clientsRouter.put("/:id", async (req, res) => {
  const parsed = clientSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  try {
    const client = await prisma.client.update({
      where: { id: Number(req.params.id) },
      data: parsed.data,
    });
    res.json(client);
  } catch {
    res.status(404).json({ error: "cliente no encontrado" });
  }
});

clientsRouter.delete("/:id", async (req, res) => {
  try {
    await prisma.client.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch {
    res.status(404).json({ error: "cliente no encontrado" });
  }
});
