// pantalla principal: resumen general del negocio simulado
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { DashboardStats } from "../types";
import { SimBanner } from "../components/SimBanner";

function formatMoney(value: number) {
  return value.toLocaleString("es-AR", { style: "currency", currency: "ARS" });
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<DashboardStats>("/dashboard")
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">resumen de tu actividad simulada</p>
        </div>
        <Link to="/facturas/nueva" className="btn">
          + nueva factura
        </Link>
      </div>

      <SimBanner text="todos los numeros de abajo salen de facturas simuladas, no representan ingresos reales." />

      {loading || !stats ? (
        <p className="text-muted">cargando...</p>
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-label">Facturas emitidas</div>
              <div className="stat-value">{stats.totalInvoices}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Ingresos simulados</div>
              <div className="stat-value">{formatMoney(stats.totalRevenue)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Clientes</div>
              <div className="stat-value">{stats.totalClients}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Productos / servicios</div>
              <div className="stat-value">{stats.totalProducts}</div>
            </div>
          </div>

          <div className="section">
            <h2 className="section-title">Ultimas facturas</h2>

            {stats.latestInvoices.length === 0 ? (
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
                    {stats.latestInvoices.map((inv) => (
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
                          <Link to={`/facturas/${inv.id}`} className="btn btn-secondary btn-sm">
                            ver
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
