// endpoints de facturas simuladas
// aca vive la logica de armar la factura, calcular totales y generar el cae falso

import { Router } from "express";
import { prisma } from "../lib/prisma";
import { invoiceSchema } from "../schemas/invoice.schema";
import { generateSimulatedCae } from "../lib/simulatedCae";
import { buildInvoicePdf } from "../lib/pdf";

export const invoicesRouter = Router();

// historial de facturas, mas nuevas primero
invoicesRouter.get("/", async (_req, res) => {
  const invoices = await prisma.invoice.findMany({
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });

  res.json(invoices);
});

// detalle completo de una factura, con items y producto de cada item
invoicesRouter.get("/:id", async (req, res) => {
  const invoice = await prisma.invoice.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      client: true,
      items: { include: { product: true } },
    },
  });

  if (!invoice) {
    return res.status(404).json({ error: "factura no encontrada" });
  }

  res.json(invoice);
});

// crea una factura simulada: valida datos, calcula totales, genera cae falso
invoicesRouter.post("/", async (req, res) => {
  const parsed = invoiceSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const { clientId, notes, items } = parsed.data;

  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) {
    return res.status(400).json({ error: "el cliente seleccionado no existe" });
  }

  // traemos los productos reales para no confiar en precios que mande el frontend
  const productIds = items.map((i) => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

  if (products.length !== productIds.length) {
    return res.status(400).json({ error: "algun producto seleccionado no existe" });
  }

  const settings = await prisma.businessSettings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  // arma los items calculando subtotal por linea
  const itemsData = items.map((item) => {
    const product = products.find((p) => p.id === item.productId)!;
    const subtotal = product.unitPrice * item.quantity;

    return {
      productId: product.id,
      quantity: item.quantity,
      unitPrice: product.unitPrice,
      ivaPercent: product.ivaPercent,
      subtotal,
    };
  });

  const total = itemsData.reduce((acc, item) => acc + item.subtotal, 0);

  // numero de factura correlativo simple, basado en cuantas facturas ya existen
  const invoiceCount = await prisma.invoice.count();
  const invoiceNumber = invoiceCount + 1;

  const { cae, dueDate } = generateSimulatedCae();

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber,
      pointOfSale: settings.pointOfSale,
      invoiceType: settings.invoiceType,
      subtotal: total,
      total,
      notes,
      simulatedCae: cae,
      simulatedCaeDue: dueDate,
      status: "authorized_simulated",
      clientId,
      items: { create: itemsData },
    },
    include: { client: true, items: { include: { product: true } } },
  });

  res.status(201).json(invoice);
});

// genera y descarga el pdf de una factura ya guardada
invoicesRouter.get("/:id/pdf", async (req, res) => {
  const invoice = await prisma.invoice.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      client: true,
      items: { include: { product: true } },
    },
  });

  if (!invoice) {
    return res.status(404).json({ error: "factura no encontrada" });
  }

  const settings = await prisma.businessSettings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  const pdfBuffer = await buildInvoicePdf({
    business: {
      businessName: settings.businessName,
      cuit: settings.cuit,
      taxCondition: settings.taxCondition,
      pointOfSale: settings.pointOfSale,
      invoiceType: settings.invoiceType,
    },
    client: invoice.client,
    invoice: {
      invoiceNumber: invoice.invoiceNumber,
      issueDate: invoice.issueDate,
      subtotal: invoice.subtotal,
      total: invoice.total,
      notes: invoice.notes,
      simulatedCae: invoice.simulatedCae,
      simulatedCaeDue: invoice.simulatedCaeDue,
    },
    items: invoice.items.map((item) => ({
      name: item.product.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      ivaPercent: item.ivaPercent,
      subtotal: item.subtotal,
    })),
  });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=factura-simulada-${invoice.invoiceNumber}.pdf`
  );
  res.send(pdfBuffer);
});
