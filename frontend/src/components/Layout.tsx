// estructura general: sidebar + contenido
import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/clientes", label: "Clientes" },
  { to: "/productos", label: "Productos" },
  { to: "/facturas/nueva", label: "Nueva factura" },
  { to: "/facturas", label: "Historial" },
  { to: "/configuracion", label: "Configuracion" },
];

export function Layout() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="dot" />
          arca invoice lab
          <span className="sidebar-tag">v0.1 · modo simulado</span>
        </div>

        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            {link.label}
          </NavLink>
        ))}

        <div className="sidebar-footer">
          facturacion 100% simulada.
          <br />
          sin conexion a arca.
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
