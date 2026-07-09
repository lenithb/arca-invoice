// validacion de productos/servicios
import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(1, "el nombre es obligatorio"),
  description: z.string().optional(),
  unitPrice: z.coerce.number().nonnegative(),
  ivaPercent: z.coerce.number().nonnegative().default(0),
  category: z.string().optional(),
  active: z.boolean().default(true),
});

export type ProductInput = z.infer<typeof productSchema>;
