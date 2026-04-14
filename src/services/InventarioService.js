/**
 * InventarioService — Lógica de negocio
 *
 * Validaciones, cálculos de disponibilidad, estados y estadísticas.
 * No depende de la UI ni de la base de datos directamente.
 */

export const CATEGORIES = [
  "Electrónica",
  "Herramientas",
  "Mobiliario",
  "Papelería",
  "Equipos",
  "Vehículos",
  "Otros",
];

// ── Cálculos ──

export function calcularDisponible(item, prestamosActivos) {
  const prestado = prestamosActivos
    .filter((p) => p.itemId === item.id && p.estado === "activo")
    .reduce((sum, p) => sum + p.cantidad, 0);
  return Math.max(0, item.cantidad - prestado);
}

export function obtenerEstado(item, prestamosActivos) {
  const disp = calcularDisponible(item, prestamosActivos);

  if (disp === 0) {
    return { key: "agotado", label: "Agotado", color: "#ef4444" };
  }
  if (disp < item.cantidad) {
    return { key: "parcial", label: "Parcial", color: "#f59e0b" };
  }
  return { key: "disponible", label: "Disponible", color: "#22c55e" };
}

// ── Validaciones ──

export function validarItem(data) {
  const errors = [];
  if (!data.nombre?.trim()) errors.push("El nombre es obligatorio");
  if (!data.cantidad || data.cantidad < 1) errors.push("La cantidad debe ser al menos 1");
  if (!data.bodegaId) errors.push("Debe seleccionar una bodega");
  return errors;
}

export function validarPrestamo(data, disponible) {
  const errors = [];
  if (!data.persona?.trim()) errors.push("El nombre de la persona es obligatorio");
  if (!data.cantidad || data.cantidad < 1) errors.push("La cantidad debe ser al menos 1");
  if (data.cantidad > disponible) errors.push(`Solo hay ${disponible} unidades disponibles`);
  return errors;
}

// ── Estadísticas ──

export function generarEstadisticas(items, prestamos, bodegas) {
  const activos = prestamos.filter((p) => p.estado === "activo");
  const totalUnidades = items.reduce((s, i) => s + i.cantidad, 0);
  const totalDisponible = items.reduce((s, i) => s + calcularDisponible(i, activos), 0);

  return {
    totalArticulos: items.length,
    totalUnidades,
    totalDisponible,
    totalPrestado: totalUnidades - totalDisponible,
    totalBodegas: bodegas.length,
    prestamosActivos: activos.length,
    articulosAgotados: items.filter((i) => calcularDisponible(i, activos) === 0).length,

    porBodega: bodegas.map((b) => {
      const bodegaItems = items.filter((i) => i.bodegaId === b.id);
      return {
        ...b,
        totalArticulos: bodegaItems.length,
        totalUnidades: bodegaItems.reduce((s, i) => s + i.cantidad, 0),
        disponible: bodegaItems.reduce((s, i) => s + calcularDisponible(i, activos), 0),
      };
    }),
  };
}
