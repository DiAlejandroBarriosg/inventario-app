/**
 * InventarioDB — Capa de persistencia (async-ready)
 *
 * Todas las funciones son async para compatibilidad con cualquier
 * backend: localStorage, Supabase, Firebase, API REST, etc.
 * Solo reemplaza este archivo para cambiar de base de datos.
 */

const TABLES = {
  ITEMS: "inv_items",
  BODEGAS: "inv_bodegas",
  PRESTAMOS: "inv_prestamos",
};

// ── Helpers privados ──

async function _read(table) {
  try {
    const raw = localStorage.getItem(table);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function _write(table, data) {
  try {
    localStorage.setItem(table, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error(`DB Write Error [${table}]:`, e);
    return false;
  }
}

async function _remove(table) {
  try {
    localStorage.removeItem(table);
    return true;
  } catch {
    return false;
  }
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
}

// ── Items ──

export async function getAllItems() {
  return (await _read(TABLES.ITEMS)) || [];
}

export async function getItemById(id) {
  const items = await getAllItems();
  return items.find((i) => i.id === id) || null;
}

export async function insertItem(item) {
  const items = await getAllItems();
  const newItem = {
    ...item,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  items.push(newItem);
  await _write(TABLES.ITEMS, items);
  return newItem;
}

export async function updateItem(id, updates) {
  const items = await getAllItems();
  const idx = items.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  items[idx] = { ...items[idx], ...updates, updatedAt: new Date().toISOString() };
  await _write(TABLES.ITEMS, items);
  return items[idx];
}

export async function deleteItem(id) {
  const items = await getAllItems();
  const filtered = items.filter((i) => i.id !== id);
  if (filtered.length === items.length) return false;
  await _write(TABLES.ITEMS, filtered);
  // Cascade: eliminar préstamos asociados
  const prestamos = await getAllPrestamos();
  await _write(TABLES.PRESTAMOS, prestamos.filter((p) => p.itemId !== id));
  return true;
}

// ── Bodegas ──

export async function getAllBodegas() {
  return (await _read(TABLES.BODEGAS)) || [];
}

export async function insertBodega(bodega) {
  const bodegas = await getAllBodegas();
  const newB = {
    id: generateId(),
    nombre: bodega.nombre,
    ubicacion: bodega.ubicacion || "",
    createdAt: new Date().toISOString(),
  };
  bodegas.push(newB);
  await _write(TABLES.BODEGAS, bodegas);
  return newB;
}

export async function deleteBodega(id) {
  const bodegas = await getAllBodegas();
  await _write(TABLES.BODEGAS, bodegas.filter((b) => b.id !== id));
  return true;
}

// ── Préstamos ──

export async function getAllPrestamos() {
  return (await _read(TABLES.PRESTAMOS)) || [];
}

export async function getPrestamosByItem(itemId) {
  const all = await getAllPrestamos();
  return all.filter((p) => p.itemId === itemId);
}

export async function insertPrestamo(prestamo) {
  const all = await getAllPrestamos();
  const newP = {
    ...prestamo,
    id: generateId(),
    fecha: new Date().toISOString(),
    estado: "activo",
  };
  all.push(newP);
  await _write(TABLES.PRESTAMOS, all);
  return newP;
}

export async function returnPrestamo(id) {
  const all = await getAllPrestamos();
  const idx = all.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  all[idx] = {
    ...all[idx],
    estado: "devuelto",
    fechaDevolucion: new Date().toISOString(),
  };
  await _write(TABLES.PRESTAMOS, all);
  return all[idx];
}

// ── Utilidades ──

export async function resetAll() {
  await Promise.all(Object.values(TABLES).map((t) => _remove(t)));
}

export async function seedDefaults() {
  const bodegas = await getAllBodegas();
  if (bodegas.length === 0) {
    for (const nombre of ["Bodega Central", "Bodega Norte", "Bodega Sur", "Bodega Este"]) {
      await insertBodega({ nombre });
    }
  }
}
