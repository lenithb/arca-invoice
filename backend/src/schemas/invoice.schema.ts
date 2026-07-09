// validacion para crear una factura simulada
import { z } from "zod";

const invoiceItemSchema = z.object({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().positive(),
});

export const invoiceSchema = z.object({
  clientId: z.coerce.number().int().positive(),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, "la factura necesita al menos un item"),
});

export type InvoiceInput = z.infer<typeof invoiceSchema>;
