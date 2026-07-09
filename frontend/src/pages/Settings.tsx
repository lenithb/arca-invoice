// configuracion del negocio (datos que van en la factura)
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { BusinessSettings } from "../types";
import { SimBanner } from "../components/SimBanner";

const emptySettings: BusinessSettings = {
  id: 1,
  businessName: "",
  cuit: "",
  taxCondition: "responsable inscripto",
  pointOfSale: 1,
  invoiceType: "Factura C",
  environment: "simulated",
};

export function Settings() {
  const [form, setForm] = useState<BusinessSettings>(emptySettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    api
      .get<BusinessSettings>("/settings")
      .then(setForm)
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      const updated = await api.put<BusinessSettings>("/settings", form);
      setForm(updated);
      setSavedMsg("configuracion guardada.");
    } catch (err) {
      setSavedMsg(err instanceof Error ? err.message : "no se pudo guardar");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-muted">cargando...</p>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Configuracion del negocio</h1>
          <p className="page-subtitle">estos datos aparecen en cada factura simulada</p>
        </div>
      </div>

      <SimBanner text="el entorno queda fijo en 'simulado'. esta version no soporta facturacion real." />

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label>Nombre del negocio</label>
            <input
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              required
            />
          </div>

          <div className="field">
            <label>CUIT (solo texto, simulado)</label>
            <input
              value={form.cuit}
              onChange={(e) => setForm({ ...form, cuit: e.target.value })}
              placeholder="20-12345678-9"
              required
            />
            <span className="field-hint">no se valida contra arca, es solo para mostrar en el pdf</span>
          </div>

          <div className="field">
            <label>Condicion frente al IVA</label>
            <select
              value={form.taxCondition}
              onChange={(e) => setForm({ ...form, taxCondition: e.target.value })}
            >
              <option>responsable inscripto</option>
              <option>monotributista</option>
              <option>exento</option>
              <option>consumidor final</option>
            </select>
          </div>

          <div className="field">
            <label>Punto de venta</label>
            <input
              type="number"
              min={1}
              value={form.pointOfSale}
              onChange={(e) => setForm({ ...form, pointOfSale: Number(e.target.value) })}
              required
            />
          </div>

          <div className="field">
            <label>Tipo de comprobante</label>
            <select
              value={form.invoiceType}
              onChange={(e) => setForm({ ...form, invoiceType: e.target.value })}
            >
              <option>Factura C</option>
              <option>Factura B</option>
              <option>Factura A</option>
            </select>
          </div>

          <div className="field">
            <label>Entorno</label>
            <input value="simulado" disabled />
          </div>
        </div>

        <hr className="divider" />

        <div className="row-between">
          <span className="text-muted" style={{ fontSize: 12.5 }}>
            {savedMsg}
          </span>
          <button className="btn" disabled={saving}>
            {saving ? "guardando..." : "guardar cambios"}
          </button>
        </div>
      </form>
    </div>
  );
}
