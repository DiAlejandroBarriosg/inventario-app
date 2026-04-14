import { useInventario } from "../../hooks/useInventario";
import { CATEGORIES } from "../../services/InventarioService";
import * as ACT from "../../state/actions";
import StatusBadge from "../shared/StatusBadge";

export default function ItemsView() {
  const {
    filteredItems,
    state,
    dispatch,
    getDisponible,
    getEstado,
    getBodega,
    deleteItem,
  } = useInventario();

  const f = state.filters;
  const setFilter = (patch) => dispatch({ type: ACT.FILTERS, payload: patch });

  return (
    <section className="view-animated">
      <div className="page-header">
        <div>
          <h1 className="page-title">Artículos</h1>
          <p className="page-subtitle">
            {filteredItems.length} resultado{filteredItems.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => dispatch({ type: ACT.MODAL, payload: "addItem" })}
        >
          + Nuevo artículo
        </button>
      </div>

      {/* Filtros */}
      <div className="filters-bar">
        <input
          className="input input--search"
          placeholder="Buscar nombre o código…"
          value={f.search}
          onChange={(e) => setFilter({ search: e.target.value })}
        />
        <select
          className="select"
          value={f.status}
          onChange={(e) => setFilter({ status: e.target.value })}
        >
          <option value="all">Todo estado</option>
          <option value="disponible">Disponible</option>
          <option value="parcial">Parcial</option>
          <option value="agotado">Agotado</option>
        </select>
        <select
          className="select"
          value={f.bodega}
          onChange={(e) => setFilter({ bodega: e.target.value })}
        >
          <option value="all">Toda bodega</option>
          {state.bodegas.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nombre}
            </option>
          ))}
        </select>
        <select
          className="select"
          value={f.categoria}
          onChange={(e) => setFilter({ categoria: e.target.value })}
        >
          <option value="all">Toda categoría</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Tabla */}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              {["Código", "Nombre", "Categoría", "Bodega", "Total", "Disp.", "Estado", "Acciones"].map(
                (h) => (
                  <th key={h}>{h}</th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={8} className="table__empty">
                  Sin resultados
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => {
                const disp = getDisponible(item);
                const estado = getEstado(item);
                return (
                  <tr key={item.id}>
                    <td className="table td--code">{item.codigo || "—"}</td>
                    <td className="table td--name">{item.nombre}</td>
                    <td>{item.categoria}</td>
                    <td>{getBodega(item.bodegaId)}</td>
                    <td className="table td--center">{item.cantidad}</td>
                    <td
                      className="table td--center"
                      style={{ fontWeight: 700, color: estado.color }}
                    >
                      {disp}
                    </td>
                    <td>
                      <StatusBadge estado={estado} />
                    </td>
                    <td>
                      <div className="table__actions">
                        <button
                          className="btn-icon"
                          title="Detalle"
                          onClick={() =>
                            dispatch({ type: ACT.MODAL, payload: { k: "detail", it: item } })
                          }
                        >
                          ◉
                        </button>
                        <button
                          className="btn-icon"
                          title="Prestar"
                          onClick={() =>
                            dispatch({ type: ACT.MODAL, payload: { k: "lend", it: item } })
                          }
                        >
                          ⇄
                        </button>
                        <button
                          className="btn-icon"
                          title="Editar"
                          onClick={() =>
                            dispatch({ type: ACT.MODAL, payload: { k: "edit", it: item } })
                          }
                        >
                          ✎
                        </button>
                        <button
                          className="btn-icon btn-icon--danger"
                          title="Eliminar"
                          onClick={async () => {
                            if (confirm(`¿Eliminar "${item.nombre}"?`)) await deleteItem(item.id);
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
