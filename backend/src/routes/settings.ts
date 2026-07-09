// endpoints de configuracion del negocio
// solo hay un registro de settings (id = 1), asi que get/put alcanzan

import { Router } from "express";
import { prisma } from "../lib/prisma";
import { settingsSchema } from "../schemas/settings.schema";

export const settingsRouter = Router();

// trae la config actual, si todavia no existe crea una por defecto
settingsRouter.get("/", async (_req, res) => {
  let settings = await prisma.businessSettings.findUnique({ where: { id: 1 } });

  if (!settings) {
    settings = await prisma.businessSettings.create({
      data: { id: 1 },
    });
  }

  res.json(settings);
});

// actualiza (o crea) la configuracion
settingsRouter.put("/", async (req, res) => {
  const parsed = settingsSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const settings = await prisma.businessSettings.upsert({
    where: { id: 1 },
    update: parsed.data,
    create: { id: 1, ...parsed.data },
  });

  res.json(settings);
});
