export default function StatusBadge({ estado }) {
  return (
    <span
      className="badge"
      style={{ background: estado.color + "18", color: estado.color }}
    >
      {estado.label}
    </span>
  );
}
