// crud de productos/servicios
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { productSchema } from "../schemas/product.schema";

export const productsRouter = Router();

productsRouter.get("/", async (_req, res) => {
  const products = await prisma.product.findMany({ orderBy: { name: "asc" } });
  res.json(products);
});

productsRouter.get("/:id", async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: Number(req.params.id) } });

  if (!product) {
    return res.status(404).json({ error: "producto no encontrado" });
  }

  res.json(product);
});

productsRouter.post("/", async (req, res) => {
  const parsed = productSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const product = await prisma.product.create({ data: parsed.data });
  res.status(201).json(product);
});

productsRouter.put("/:id", async (req, res) => {
  const parsed = productSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  try {
    const product = await prisma.product.update({
      where: { id: Number(req.params.id) },
      data: parsed.data,
    });
    res.json(product);
  } catch {
    res.status(404).json({ error: "producto no encontrado" });
  }
});

productsRouter.delete("/:id", async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch {
    res.status(404).json({ error: "producto no encontrado" });
  }
});
