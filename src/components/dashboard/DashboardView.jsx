import { useInventario } from "../../hooks/useInventario";
import * as ACT from "../../state/actions";
import StatusBadge from "../shared/StatusBadge";

export default function DashboardView() {
  const { stats, dispatch, state, getEstado } = useInventario();

  const cards = [
    { label: "Artículos", value: stats.totalArticulos, color: "#818cf8", icon: "▣" },
    { label: "Unidades", value: stats.totalUnidades, color: "#60a5fa", icon: "⊞" },
    { label: "Disponibles", value: stats.totalDisponible, color: "#34d399", icon: "✓" },
    { label: "Prestadas", value: stats.totalPrestado, color: "#fbbf24", icon: "⇄" },
    { label: "Agotados", value: stats.articulosAgotados, color: "#f87171", icon: "✕" },
    { label: "Préstamos", value: stats.prestamosActivos, color: "#c084fc", icon: "⊡" },
  ];

  const recent = [...state.items]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  return (
    <section className="view-animated">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Vista general del sistema</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => dispatch({ type: ACT.MODAL, payload: "addItem" })}
        >
          + Nuevo artículo
        </button>
      </div>

      {/* Métricas */}
      <div className="metric-grid">
        {cards.map((c, i) => (
          <div
            key={i}
            className="metric-card"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <div
              className="metric-card__icon"
              style={{ background: c.color + "18", color: c.color }}
            >
              {c.icon}
            </div>
            <div className="metric-card__value" style={{ color: c.color }}>
              {c.value}
            </div>
            <div className="metric-card__label">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Paneles inferiores */}
      <div className="dash-grid">
        {/* Por bodega */}
        <div className="panel">
          <h3 className="panel__title">Distribución por bodega</h3>
          {stats.porBodega.map((b) => (
            <div key={b.id} className="bodega-row">
              <div style={{ flex: 1 }}>
                <div className="bodega-row__name">{b.nombre}</div>
                <div className="bodega-row__meta">
                  {b.totalArticulos} arts · {b.disponible}/{b.totalUnidades} disp.
                </div>
              </div>
              <div className="mini-bar">
                <div
                  className="mini-bar__fill"
                  style={{
                    width: b.totalUnidades
                      ? `${(b.disponible / b.totalUnidades) * 100}%`
                      : "0%",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Últimos artículos */}
        <div className="panel">
          <div className="panel__header">
            <h3 className="panel__title">Últimos artículos</h3>
            <button
              className="btn-link"
              onClick={() => dispatch({ type: ACT.VIEW, payload: "items" })}
            >
              Ver todos →
            </button>
          </div>
          {recent.map((item) => {
            const estado = getEstado(item);
            return (
              <div key={item.id} className="recent-row">
                <span className="recent-row__name">{item.nombre}</span>
                <StatusBadge estado={estado} />
              </div>
            );
          })}
          {recent.length === 0 && (
            <p style={{ color: "var(--text-faint)", fontSize: 13 }}>
              Sin artículos aún
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
