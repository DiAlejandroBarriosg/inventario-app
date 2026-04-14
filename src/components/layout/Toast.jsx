import { useInventario } from "../../hooks/useInventario";

export default function Toast() {
  const { state } = useInventario();

  if (!state.toast) return null;

  const typeClass =
    state.toast.type === "error"
      ? "toast--error"
      : state.toast.type === "warn"
      ? "toast--warn"
      : "toast--success";

  return <div className={`toast ${typeClass}`}>{state.toast.msg}</div>;
}
