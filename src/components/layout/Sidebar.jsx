import { useInventario } from "../../hooks/useInventario";
import * as ACT from "../../state/actions";

const NAV_ITEMS = [
  { id: "dashboard", icon: "▣", label: "Dashboard" },
  { id: "items", icon: "☰", label: "Artículos" },
  { id: "prestamos", icon: "⇄", label: "Préstamos" },
  { id: "bodegas", icon: "⌂", label: "Bodegas" },
];

export default function Sidebar() {
  const { state, dispatch, resetAll } = useInventario();

  return (
    <nav className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__brand-icon">◈</span>
        <span className="sidebar__brand-name">INVENTARIO</span>
      </div>

      <div className="sidebar__nav">
        {NAV_ITEMS.map((n) => (
          <button
            key={n.id}
            onClick={() => dispatch({ type: ACT.VIEW, payload: n.id })}
            className={`sidebar__nav-btn ${
              state.view === n.id ? "sidebar__nav-btn--active" : ""
            }`}
          >
            <span className="sidebar__nav-icon">{n.icon}</span>
            {n.label}
          </button>
        ))}
      </div>

      <div className="sidebar__footer">
        <div className="sidebar__db-status">
          <span className="sidebar__db-dot" />
          BD activa · 3 tablas
        </div>
        <button
          className="sidebar__reset-btn"
          onClick={async () => {
            if (confirm("¿Reiniciar TODOS los datos?")) await resetAll();
          }}
        >
          Reiniciar BD
        </button>
      </div>
    </nav>
  );
}
