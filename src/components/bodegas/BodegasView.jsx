import { useState } from "react";
import { useInventario } from "../../hooks/useInventario";

export default function BodegasView() {
  const { state, stats, addBodega, deleteBodega } = useInventario();
  const [nombre, setNombre] = useState("");
  const [ubicacion, setUbicacion] = useState("");

  const handleAdd = async () => {
    const ok = await addBodega({ nombre, ubicacion });
    if (ok) {
      setNombre("");
      setUbicacion("");
    }
  };

  return (
    <section className="view-animated">
      <div className="page-header">
        <div>
          <h1 className="page-title">Bodegas</h1>
          <p className="page-subtitle">
            {state.bodegas.length} registrada{state.bodegas.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Formulario de nueva bodega */}
      <div style={{ display: "flex", gap: 8, marginBottom: 28, flexWrap: "wrap" }}>
        <input
          className="input input--search"
          style={{ minWidth: 180 }}
          placeholder="Nombre de bodega…"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <input
          className="input input--search"
          style={{ minWidth: 180 }}
          placeholder="Ubicación (opcional)…"
          value={ubicacion}
          onChange={(e) => setUbicacion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <button className="btn-primary" onClick={handleAdd}>
          + Agregar
        </button>
      </div>

      {/* Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
          gap: 16,
        }}
      >
        {stats.porBodega.map((b) => (
          <div key={b.id} className="bodega-card">
            <div className="bodega-card__header">
              <div className="bodega-card__info">
                <span className="bodega-card__icon">⌂</span>
                <div>
                  <h3 className="bodega-card__name">{b.nombre}</h3>
                  {b.ubicacion && (
                    <p className="bodega-card__location">{b.ubicacion}</p>
                  )}
                </div>
              </div>
              {b.totalArticulos === 0 && (
                <button
                  className="btn-icon btn-icon--danger"
                  onClick={async () => {
                    if (confirm(`¿Eliminar bodega "${b.nombre}"?`))
                      await deleteBodega(b.id);
                  }}
                >
                  ✕
                </button>
              )}
            </div>

            <div className="bodega-card__stats">
              <div>
                <div className="bodega-card__stat-value" style={{ color: "#60a5fa" }}>
                  {b.totalArticulos}
                </div>
                <div className="bodega-card__stat-label">Artículos</div>
              </div>
              <div>
                <div className="bodega-card__stat-value" style={{ color: "#34d399" }}>
                  {b.disponible}
                </div>
                <div className="bodega-card__stat-label">Disponibles</div>
              </div>
              <div>
                <div className="bodega-card__stat-value" style={{ color: "#94a3b8" }}>
                  {b.totalUnidades}
                </div>
                <div className="bodega-card__stat-label">Total</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
