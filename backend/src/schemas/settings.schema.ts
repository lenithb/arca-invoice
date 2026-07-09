// validacion de la configuracion del negocio
import { z } from "zod";

export const settingsSchema = z.object({
  businessName: z.string().min(1, "el nombre del negocio es obligatorio"),
  cuit: z.string().min(1, "el cuit es obligatorio (solo texto, no se valida contra arca)"),
  taxCondition: z.string().min(1),
  pointOfSale: z.coerce.number().int().positive(),
  invoiceType: z.string().min(1),
  environment: z.literal("simulated").default("simulated"),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
