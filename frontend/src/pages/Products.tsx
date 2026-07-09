// crud de productos/servicios, mismo patron que la pantalla de clientes
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Product } from "../types";

const emptyForm = {
  name: "",
  description: "",
  unitPrice: 0,
  ivaPercent: 21,
  category: "",
  active: true,
};

export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    api
      .get<Product[]>("/products")
      .then(setProducts)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openNewForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
  }

  function openEditForm(product: Product) {
    setForm({
      name: product.name,
      description: product.description || "",
      unitPrice: product.unitPrice,
      ivaPercent: product.ivaPercent,
      category: product.category || "",
      active: product.active,
    });
    setEditingId(product.id);
    setShowForm(true);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, form);
      } else {
        await api.post("/products", form);
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "no se pudo guardar el producto");
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("¿eliminar este producto?")) return;
    await api.delete(`/products/${id}`);
    load();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Productos y servicios</h1>
          <p className="page-subtitle">lo que despues se selecciona al armar una factura</p>
        </div>
        {!showForm && (
          <button className="btn" onClick={openNewForm}>
            + nuevo producto
          </button>
        )}
      </div>

      {showForm && (
        <form className="card section" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field full">
              <label>Nombre</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="field full">
              <label>Descripcion (opcional)</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Precio unitario</label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: Number(e.target.value) })}
                required
              />
            </div>

            <div className="field">
              <label>IVA %</label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={form.ivaPercent}
                onChange={(e) => setForm({ ...form, ivaPercent: Number(e.target.value) })}
              />
              <span className="field-hint">factura c no lo discrimina, pero queda guardado</span>
            </div>

            <div className="field">
              <label>Categoria (opcional)</label>
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Estado</label>
              <select
                value={form.active ? "activo" : "inactivo"}
                onChange={(e) => setForm({ ...form, active: e.target.value === "activo" })}
              >
                <option value="activo">activo</option>
                <option value="inactivo">inactivo</option>
              </select>
            </div>
          </div>

          {error && <p className="field-error">{error}</p>}

          <div className="row" style={{ marginTop: 16 }}>
            <button className="btn">{editingId ? "guardar cambios" : "crear producto"}</button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
              cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-muted">cargando...</p>
      ) : products.length === 0 ? (
        <div className="card empty-state">todavia no cargaste ningun producto o servicio.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Categoria</th>
                <th>Precio</th>
                <th>IVA</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td className="text-muted">{product.category || "—"}</td>
                  <td className="mono">
                    {product.unitPrice.toLocaleString("es-AR", {
                      style: "currency",
                      currency: "ARS",
                    })}
                  </td>
                  <td className="mono">{product.ivaPercent}%</td>
                  <td>
                    <span className="badge" style={{ borderColor: product.active ? "var(--black)" : undefined }}>
                      {product.active ? "activo" : "inactivo"}
                    </span>
                  </td>
                  <td>
                    <div className="row">
                      <button className="btn btn-secondary btn-sm" onClick={() => openEditForm(product)}>
                        editar
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(product.id)}>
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
