// detalle completo de una factura simulada puntual
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api, pdfDownloadUrl } from "../api/client";
import { Invoice } from "../types";
import { SimBanner } from "../components/SimBanner";

function formatMoney(value: number) {
  return value.toLocaleString("es-AR", { style: "currency", currency: "ARS" });
}

export function InvoiceDetail() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<Invoice>(`/invoices/${id}`)
      .then(setInvoice)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-muted">cargando...</p>;
  if (!invoice) return <p className="text-muted">factura no encontrada.</p>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Factura #{String(invoice.invoiceNumber).padStart(8, "0")}
          </h1>
          <p className="page-subtitle">
            {invoice.invoiceType} · emitida el {new Date(invoice.issueDate).toLocaleDateString("es-AR")}
          </p>
        </div>
        <div className="row">
          <Link to="/facturas" className="btn btn-secondary">
            volver al historial
          </Link>
          <a href={pdfDownloadUrl(invoice.id)} className="btn">
            descargar PDF
          </a>
        </div>
      </div>

      <SimBanner text="este comprobante fue generado en modo simulado y no tiene validez fiscal." />

      <div className="card two-col">
        <div>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Cliente</p>
          <p style={{ fontWeight: 600, margin: "0 0 2px" }}>{invoice.client.name}</p>
          <p className="text-muted mono" style={{ fontSize: 13, margin: 0 }}>
            {invoice.client.documentType} {invoice.client.documentNumber}
          </p>
          <p className="text-muted" style={{ fontSize: 13, margin: "2px 0 0" }}>
            {invoice.client.taxCondition}
          </p>
          {invoice.client.email && (
            <p className="text-muted" style={{ fontSize: 13, margin: "2px 0 0" }}>
              {invoice.client.email}
            </p>
          )}
        </div>

        <div>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Autorizacion simulada</p>
          <p className="mono" style={{ fontSize: 14, margin: "0 0 2px" }}>
            CAE: {invoice.simulatedCae}
          </p>
          <p className="text-muted" style={{ fontSize: 13, margin: 0 }}>
            vence: {new Date(invoice.simulatedCaeDue).toLocaleDateString("es-AR")}
          </p>
          <span className="badge simulated" style={{ marginTop: 8 }}>
            <span className="dot" /> {invoice.status.replace("_", " ")}
          </span>
        </div>
      </div>

      <div className="section" style={{ marginTop: 24 }}>
        <h2 className="section-title">Items</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Precio unit.</th>
                <th>IVA</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.product.name}</td>
                  <td>{item.quantity}</td>
                  <td className="mono">{formatMoney(item.unitPrice)}</td>
                  <td className="mono">{item.ivaPercent}%</td>
                  <td className="mono">{formatMoney(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="totals-box">
          <div className="totals-line grand">
            <span>Total</span>
            <span>{formatMoney(invoice.total)}</span>
          </div>
        </div>
      </div>

      {invoice.notes && (
        <div className="section">
          <h2 className="section-title">Notas</h2>
          <p className="text-muted" style={{ fontSize: 13.5 }}>
            {invoice.notes}
          </p>
        </div>
      )}
    </div>
  );
}
