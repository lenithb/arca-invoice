// punto de entrada del backend
// arca-invoice-lab v0.1 - todo lo que pasa aca es simulado, nunca se conecta a arca de verdad

import "dotenv/config";
import express from "express";
import cors from "cors";

import { settingsRouter } from "./routes/settings";
import { clientsRouter } from "./routes/clients";
import { productsRouter } from "./routes/products";
import { invoicesRouter } from "./routes/invoices";
import { dashboardRouter } from "./routes/dashboard";

const app = express();
const port = process.env.PORT || 4000;

// chequeo de seguridad simple: esta version solo puede correr en modo simulado
if (process.env.SIMULATED_MODE !== "true") {
  console.error(
    "SIMULATED_MODE tiene que estar en 'true'. esta version no soporta facturacion real."
  );
  process.exit(1);
}

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", mode: "simulated" });
});

app.use("/api/settings", settingsRouter);
app.use("/api/clients", clientsRouter);
app.use("/api/products", productsRouter);
app.use("/api/invoices", invoicesRouter);
app.use("/api/dashboard", dashboardRouter);

app.listen(port, () => {
  console.log(`arca-invoice-lab backend corriendo en modo simulado - puerto ${port}`);
});
