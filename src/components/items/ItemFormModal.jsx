import { useState } from "react";
import { useInventario } from "../../hooks/useInventario";
import { CATEGORIES } from "../../services/InventarioService";
import * as ACT from "../../state/actions";
import Overlay from "../layout/Overlay";
import Field from "../shared/Field";

export default function ItemFormModal({ item }) {
  const { state, dispatch, addItem, updateItem } = useInventario();
  const isEdit = !!item;

  const [form, setForm] = useState({
    nombre: item?.nombre || "",
    codigo: item?.codigo || "",
    categoria: item?.categoria || CATEGORIES[0],
    bodegaId: item?.bodegaId || state.bodegas[0]?.id || "",
    cantidad: item?.cantidad || 1,
    descripcion: item?.descripcion || "",
  });

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const close = () => dispatch({ type: ACT.MODAL, payload: null });

  const handleSubmit = async () => {
    const ok = isEdit ? await updateItem(item.id, form) : await addItem(form);
    if (ok) close();
  };

  return (
    <Overlay onClose={close}>
      <h2 className="modal__title">
        {isEdit ? "Editar artículo" : "Nuevo artículo"}
      </h2>

      <div className="form-grid">
        <Field label="Nombre *">
          <input
            className="input"
            value={form.nombre}
            onChange={(e) => set("nombre", e.target.value)}
            placeholder="Ej: Monitor LG 27″"
          />
        </Field>

        <Field label="Código">
          <input
            className="input"
            value={form.codigo}
            onChange={(e) => set("codigo", e.target.value)}
            placeholder="EQ-042"
          />
        </Field>

        <Field label="Categoría">
          <select
            className="input"
            value={form.categoria}
            onChange={(e) => set("categoria", e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>

        <Field label="Bodega">
          <select
            className="input"
            value={form.bodegaId}
            onChange={(e) => set("bodegaId", e.target.value)}
          >
            {state.bodegas.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nombre}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Cantidad">
          <input
            className="input"
            type="number"
            min="1"
            value={form.cantidad}
            onChange={(e) => set("cantidad", e.target.value)}
          />
        </Field>

        <div className="form-grid__full">
          <Field label="Descripción">
            <textarea
              className="input"
              style={{ minHeight: 56, resize: "vertical" }}
              value={form.descripcion}
              onChange={(e) => set("descripcion", e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className="modal__footer">
        <button className="btn-ghost" onClick={close}>
          Cancelar
        </button>
        <button className="btn-primary" onClick={handleSubmit}>
          {isEdit ? "Guardar" : "Agregar"}
        </button>
      </div>
    </Overlay>
  );
}
