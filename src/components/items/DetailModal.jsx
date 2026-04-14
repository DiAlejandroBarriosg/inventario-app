import { useInventario } from "../../hooks/useInventario";
import * as ACT from "../../state/actions";
import Overlay from "../layout/Overlay";
import StatusBadge from "../shared/StatusBadge";

export default function DetailModal({ item }) {
  const { dispatch, getDisponible, getEstado, getBodega, returnPrestamo, prestamosActivos } =
    useInventario();

  const disp = getDisponible(item);
  const estado = getEstado(item);
  const itemPrestamos = prestamosActivos.filter((p) => p.itemId === item.id);
  const close = () => dispatch({ type: ACT.MODAL, payload: null });

  const details = [
    ["Código", item.codigo || "—"],
    ["Categoría", item.categoria],
    ["Bodega", getBodega(item.bodegaId)],
    ["Total", item.cantidad],
    ["Disponible", disp],
    ["Creado", new Date(item.createdAt).toLocaleDateString("es-GT")],
  ];

  return (
    <Overlay onClose={close}>
      <div className="modal__header">
        <h2 className="modal__title">{item.nombre}</h2>
        <StatusBadge estado={estado} />
      </div>

      <div className="modal__detail-grid">
        {details.map(([label, value]) => (
          <div key={label}>
            <div className="modal__detail-label">{label}</div>
            <div className="modal__detail-value">{value}</div>
          </div>
        ))}
      </div>

      {item.descripcion && (
        <p
          style={{
            color: "var(--text-muted)",
            fontSize: 13,
            lineHeight: 1.6,
            borderTop: "1px solid var(--border-primary)",
            paddingTop: 12,
            marginBottom: 14,
          }}
        >
          {item.descripcion}
        </p>
      )}

      {itemPrestamos.length > 0 && (
        <div style={{ borderTop: "1px solid var(--border-primary)", paddingTop: 14 }}>
          <h4 className="modal__section-title">
            Préstamos ({itemPrestamos.length})
          </h4>
          {itemPrestamos.map((p) => (
            <div key={p.id} className="modal__prestamo-row">
              <span>
                <strong style={{ color: "var(--text-primary)" }}>{p.persona}</strong>
                <span style={{ color: "var(--text-faint)", fontSize: 12, marginLeft: 8 }}>
                  {p.cantidad} und.
                </span>
              </span>
              <button className="btn-action" onClick={() => returnPrestamo(p.id)}>
                Devolver
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="modal__footer">
        <button className="btn-ghost" onClick={close}>
          Cerrar
        </button>
        {disp > 0 && (
          <button
            className="btn-primary"
            onClick={() =>
              dispatch({ type: ACT.MODAL, payload: { k: "lend", it: item } })
            }
          >
            Prestar
          </button>
        )}
      </div>
    </Overlay>
  );
}
