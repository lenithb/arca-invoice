// crud de clientes, con formulario simple que aparece arriba de la tabla
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Client } from "../types";

const emptyForm = {
  name: "",
  documentType: "DNI",
  documentNumber: "",
  taxCondition: "consumidor final",
  email: "",
  address: "",
};

export function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    api
      .get<Client[]>("/clients")
      .then(setClients)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openNewForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
  }

  function openEditForm(client: Client) {
    setForm({
      name: client.name,
      documentType: client.documentType,
      documentNumber: client.documentNumber,
      taxCondition: client.taxCondition,
      email: client.email || "",
      address: client.address || "",
    });
    setEditingId(client.id);
    setShowForm(true);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await api.put(`/clients/${editingId}`, form);
      } else {
        await api.post("/clients", form);
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "no se pudo guardar el cliente");
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("¿eliminar este cliente?")) return;
    await api.delete(`/clients/${id}`);
    load();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Clientes</h1>
          <p className="page-subtitle">personas o empresas a las que les facturas</p>
        </div>
        {!showForm && (
          <button className="btn" onClick={openNewForm}>
            + nuevo cliente
          </button>
        )}
      </div>

      {showForm && (
        <form className="card section" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field">
              <label>Nombre</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="field">
              <label>Tipo de documento</label>
              <select
                value={form.documentType}
                onChange={(e) => setForm({ ...form, documentType: e.target.value })}
              >
                <option>DNI</option>
                <option>CUIT</option>
                <option>CUIL</option>
                <option>PASAPORTE</option>
              </select>
            </div>

            <div className="field">
              <label>Numero de documento</label>
              <input
                value={form.documentNumber}
                onChange={(e) => setForm({ ...form, documentNumber: e.target.value })}
                required
              />
            </div>

            <div className="field">
              <label>Condicion frente al IVA</label>
              <select
                value={form.taxCondition}
                onChange={(e) => setForm({ ...form, taxCondition: e.target.value })}
              >
                <option>consumidor final</option>
                <option>responsable inscripto</option>
                <option>monotributista</option>
                <option>exento</option>
              </select>
            </div>

            <div className="field">
              <label>Email (opcional)</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Direccion (opcional)</label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>

          {error && <p className="field-error">{error}</p>}

          <div className="row" style={{ marginTop: 16 }}>
            <button className="btn">{editingId ? "guardar cambios" : "crear cliente"}</button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
              cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-muted">cargando...</p>
      ) : clients.length === 0 ? (
        <div className="card empty-state">todavia no cargaste ningun cliente.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Documento</th>
                <th>Condicion IVA</th>
                <th>Contacto</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id}>
                  <td>{client.name}</td>
                  <td className="mono">
                    {client.documentType} {client.documentNumber}
                  </td>
                  <td className="text-muted">{client.taxCondition}</td>
                  <td className="text-muted">{client.email || "—"}</td>
                  <td>
                    <div className="row">
                      <button className="btn btn-secondary btn-sm" onClick={() => openEditForm(client)}>
                        editar
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(client.id)}>
                        eliminar
                      </button>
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
