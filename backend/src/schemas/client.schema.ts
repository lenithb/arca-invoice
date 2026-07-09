// validacion de clientes
import { z } from "zod";

export const clientSchema = z.object({
  name: z.string().min(1, "el nombre es obligatorio"),
  documentType: z.string().min(1),
  documentNumber: z.string().min(1),
  taxCondition: z.string().min(1),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().optional(),
});

export type ClientInput = z.infer<typeof clientSchema>;
