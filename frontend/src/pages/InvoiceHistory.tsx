// listado de todas las facturas generadas
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, pdfDownloadUrl } from "../api/client";
import { Invoice } from "../types";

function formatMoney(value: number) {
  return value.toLocaleString("es-AR", { style: "currency", currency: "ARS" });
}

export function InvoiceHistory() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<Invoice[]>("/invoices")
      .then(setInvoices)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Historial de facturas</h1>
          <p className="page-subtitle">todas las facturas simuladas generadas hasta ahora</p>
        </div>
        <Link to="/facturas/nueva" className="btn">
          + nueva factura
        </Link>
      </div>

      {loading ? (
        <p className="text-muted">cargando...</p>
      ) : invoices.length === 0 ? (
        <div className="card empty-state">
          todavia no generaste ninguna factura. <Link to="/facturas/nueva">crear la primera →</Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nro</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="mono">{String(inv.invoiceNumber).padStart(8, "0")}</td>
                  <td>{inv.client.name}</td>
                  <td>{new Date(inv.issueDate).toLocaleDateString("es-AR")}</td>
                  <td className="mono">{formatMoney(inv.total)}</td>
                  <td>
                    <span className="badge simulated">
                      <span className="dot" /> autorizada (sim)
                    </span>
                  </td>
                  <td>
                    <div className="row">
                      <Link to={`/facturas/${inv.id}`} className="btn btn-secondary btn-sm">
                        ver detalle
                      </Link>
                      <a href={pdfDownloadUrl(inv.id)} className="btn btn-secondary btn-sm">
                        descargar PDF
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
