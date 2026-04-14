import { useInventario } from "../../hooks/useInventario";

export default function PrestamosView() {
  const { state, prestamosActivos, returnPrestamo, getBodega } = useInventario();

  const rows = prestamosActivos
    .map((p) => {
      const item = state.items.find((i) => i.id === p.itemId);
      return {
        ...p,
        nombre: item?.nombre || "?",
        codigo: item?.codigo || "",
        bodega: item ? getBodega(item.bodegaId) : "",
      };
    })
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  return (
    <section className="view-animated">
      <div className="page-header">
        <div>
          <h1 className="page-title">Préstamos activos</h1>
          <p className="page-subtitle">
            {rows.length} registro{rows.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              {["Artículo", "Código", "Bodega", "Persona", "Cant.", "Fecha", ""].map(
                (h) => (
                  <th key={h}>{h}</th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="table__empty">
                  No hay préstamos activos
                </td>
              </tr>
            ) : (
              rows.map((p) => (
                <tr key={p.id}>
                  <td className="table td--name">{p.nombre}</td>
                  <td className="table td--code">{p.codigo || "—"}</td>
                  <td>{p.bodega}</td>
                  <td className="table td--persona">{p.persona}</td>
                  <td className="table td--center">{p.cantidad}</td>
                  <td>
                    {new Date(p.fecha).toLocaleDateString("es-GT", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td>
                    <button
                      className="btn-action"
                      onClick={() => returnPrestamo(p.id)}
                    >
                      Devolver
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
