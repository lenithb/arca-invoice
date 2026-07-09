// define las rutas de la app
import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Clients } from "./pages/Clients";
import { Products } from "./pages/Products";
import { Settings } from "./pages/Settings";
import { InvoiceCreate } from "./pages/InvoiceCreate";
import { InvoiceHistory } from "./pages/InvoiceHistory";
import { InvoiceDetail } from "./pages/InvoiceDetail";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/clientes" element={<Clients />} />
        <Route path="/productos" element={<Products />} />
        <Route path="/configuracion" element={<Settings />} />
        <Route path="/facturas/nueva" element={<InvoiceCreate />} />
        <Route path="/facturas" element={<InvoiceHistory />} />
        <Route path="/facturas/:id" element={<InvoiceDetail />} />
      </Route>
    </Routes>
  );
}
