import { useState } from "react";
import { useInventario } from "../../hooks/useInventario";
import * as ACT from "../../state/actions";
import Overlay from "../layout/Overlay";
import Field from "../shared/Field";

export default function LendFormModal({ item }) {
  const { dispatch, addPrestamo, getDisponible } = useInventario();
  const [persona, setPersona] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const disp = getDisponible(item);
  const close = () => dispatch({ type: ACT.MODAL, payload: null });

  const handleSubmit = async () => {
    const ok = await addPrestamo({ itemId: item.id, persona, cantidad });
    if (ok) close();
  };

  return (
    <Overlay onClose={close}>
      <h2 className="modal__title">Registrar préstamo</h2>
      <p className="modal__subtitle">
        <strong style={{ color: "var(--text-primary)" }}>{item.nombre}</strong>
        {" — "}
        <span style={{ color: "var(--accent-green)" }}>{disp} disponibles</span>
      </p>

      <Field label="Persona que recibe *">
        <input
          className="input"
          value={persona}
          onChange={(e) => setPersona(e.target.value)}
          placeholder="Nombre completo"
        />
      </Field>

      <div style={{ marginTop: 12 }}>
        <Field label="Cantidad a prestar">
          <input
            className="input"
            type="number"
            min="1"
            max={disp}
            value={cantidad}
            onChange={(e) => setCantidad(Number(e.target.value))}
          />
        </Field>
      </div>

      <div className="modal__footer">
        <button className="btn-ghost" onClick={close}>
          Cancelar
        </button>
        <button className="btn-primary" onClick={handleSubmit}>
          Registrar
        </button>
      </div>
    </Overlay>
  );
}
