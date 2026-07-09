// pantalla para armar una factura simulada nueva
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { Client, Product } from "../types";
import { SimBanner } from "../components/SimBanner";

interface DraftItem {
  productId: number;
  quantity: number;
}

function formatMoney(value: number) {
  return value.toLocaleString("es-AR", { style: "currency", currency: "ARS" });
}

export function InvoiceCreate() {
  const navigate = useNavigate();

  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [clientId, setClientId] = useState<number | "">("");
  const [items, setItems] = useState<DraftItem[]>([]);
  const [notes, setNotes] = useState("");
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get<Client[]>("/clients").then(setClients);
    api.get<Product[]>("/products").then((all) => setProducts(all.filter((p) => p.active)));
  }, []);

  function addItem() {
    if (products.length === 0) return;
    setItems([...items, { productId: products[0].id, quantity: 1 }]);
  }

  function updateItem(index: number, patch: Partial<DraftItem>) {
    setItems(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index));
  }

  function productOf(id: number) {
    return products.find((p) => p.id === id);
  }

  const total = items.reduce((acc, item) => {
    const product = productOf(item.productId);
    return acc + (product ? product.unitPrice * item.quantity : 0);
  }, 0);

  function handleReview(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!clientId) {
      setError("elegi un cliente");
      return;
    }
    if (items.length === 0) {
      setError("agrega al menos un producto o servicio");
      return;
    }

    setPreview(true);
  }

  async function handleConfirm() {
    setSaving(true);
    setError("");
    try {
      const invoice = await api.post<{ id: number }>("/invoices", {
        clientId,
        notes,
        items,
      });
      navigate(`/facturas/${invoice.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "no se pudo generar la factura");
      setSaving(false);
    }
  }

  const selectedClient = clients.find((c) => c.id === clientId);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Nueva factura</h1>
          <p className="page-subtitle">se genera con un CAE simulado, no tiene validez fiscal</p>
        </div>
      </div>

      <SimBanner />

      {!preview ? (
        <form className="card" onSubmit={handleReview}>
          <div className="section">
            <h2 className="section-title">Cliente</h2>
            <div className="field">
              <select value={clientId} onChange={(e) => setClientId(Number(e.target.value) || "")}>
                <option value="">seleccionar cliente...</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.documentType} {c.documentNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="section">
            <div className="row-between">
              <h2 className="section-title">Items</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
                + agregar item
              </button>
            </div>

            {items.length === 0 ? (
              <p className="text-muted" style={{ fontSize: 13 }}>
                todavia no agregaste ningun producto o servicio.
              </p>
            ) : (
              <div>
                <div className="items-row head">
                  <span>Producto</span>
                  <span>Cant.</span>
                  <span>Precio</span>
                  <span>Subtotal</span>
                  <span></span>
                </div>
                {items.map((item, index) => {
                  const product = productOf(item.productId);
                  const subtotal = product ? product.unitPrice * item.quantity : 0;
                  return (
                    <div className="items-row" key={index}>
                      <select
                        value={item.productId}
                        onChange={(e) => updateItem(index, { productId: Number(e.target.value) })}
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0.01}
                        step="0.01"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
                      />
                      <span className="mono text-muted">{product ? formatMoney(product.unitPrice) : "-"}</span>
                      <span className="mono">{formatMoney(subtotal)}</span>
                      <button type="button" className="remove-btn" onClick={() => removeItem(index)}>
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="totals-box">
              <div className="totals-line grand">
                <span>Total</span>
                <span>{formatMoney(total)}</span>
              </div>
            </div>
          </div>

          <div className="section">
            <h2 className="section-title">Notas (opcional)</h2>
            <div className="field">
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>

          {error && <p className="field-error">{error}</p>}

          <button className="btn">revisar factura</button>
        </form>
      ) : (
        <div className="card">
          <h2 className="section-title">Vista previa</h2>
          <p className="text-muted" style={{ fontSize: 13 }}>
            revisa los datos antes de generar la autorizacion simulada.
          </p>

          <hr className="divider" />

          <div className="two-col">
            <div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Cliente</p>
              <p style={{ fontWeight: 600, marginTop: 0 }}>{selectedClient?.name}</p>
              <p className="text-muted mono" style={{ fontSize: 13 }}>
                {selectedClient?.documentType} {selectedClient?.documentNumber}
              </p>
            </div>
          </div>

          <div className="items-row head" style={{ marginTop: 20 }}>
            <span>Producto</span>
            <span>Cant.</span>
            <span>Precio</span>
            <span>Subtotal</span>
            <span></span>
          </div>
          {items.map((item, index) => {
            const product = productOf(item.productId);
            const subtotal = product ? product.unitPrice * item.quantity : 0;
            return (
              <div className="items-row" key={index}>
                <span>{product?.name}</span>
                <span>{item.quantity}</span>
                <span className="mono text-muted">{product ? formatMoney(product.unitPrice) : "-"}</span>
                <span className="mono">{formatMoney(subtotal)}</span>
                <span></span>
              </div>
            );
          })}

          <div className="totals-box">
            <div className="totals-line grand">
              <span>Total</span>
              <span>{formatMoney(total)}</span>
            </div>
          </div>

          {notes && (
            <p className="text-muted" style={{ fontSize: 13 }}>
              notas: {notes}
            </p>
          )}

          {error && <p className="field-error">{error}</p>}

          <div className="row" style={{ marginTop: 20 }}>
            <button className="btn" onClick={handleConfirm} disabled={saving}>
              {saving ? "generando..." : "confirmar y generar CAE simulado"}
            </button>
            <button className="btn btn-secondary" onClick={() => setPreview(false)} disabled={saving}>
              volver a editar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
