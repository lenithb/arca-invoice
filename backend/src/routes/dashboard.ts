// endpoint con los numeros que se muestran en el dashboard
import { Router } from "express";
import { prisma } from "../lib/prisma";

export const dashboardRouter = Router();

dashboardRouter.get("/", async (_req, res) => {
  const [totalInvoices, totalClients, totalProducts, invoices, latestInvoices] =
    await Promise.all([
      prisma.invoice.count(),
      prisma.client.count(),
      prisma.product.count(),
      prisma.invoice.findMany({ select: { total: true } }),
      prisma.invoice.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { client: true },
      }),
    ]);

  const totalRevenue = invoices.reduce((acc, inv) => acc + inv.total, 0);

  res.json({
    totalInvoices,
    totalRevenue,
    totalClients,
    totalProducts,
    latestInvoices,
  });
});
