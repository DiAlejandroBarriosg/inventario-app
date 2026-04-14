/**
 * InventarioDB — Capa de persistencia (Supabase)
 *
 * INSTRUCCIONES:
 * 1. Reemplaza TU_SUPABASE_URL y TU_SUPABASE_ANON_KEY con tus valores
 * 2. Los encuentras en: Supabase > tu proyecto > Connect (botón verde arriba)
 */

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://gvabikqmwomgvzzcirrr.supabase.co",      // Settings > API > Project URL
  "sb_publishable_rbWmYszwvLELe5Z94VLyBA_LHAYz6-z"  // Settings > API > anon/public key
);

// ══════════════════════════════════════════════
//  Helpers: conversión camelCase ↔ snake_case
//  La app usa camelCase, Supabase usa snake_case
// ══════════════════════════════════════════════

function toApp(row) {
  if (!row) return null;
  const map = {
    bodega_id: "bodegaId",
    item_id: "itemId",
    created_at: "createdAt",
    updated_at: "updatedAt",
    fecha_devolucion: "fechaDevolucion",
  };
  const result = {};
  for (const [key, value] of Object.entries(row)) {
    result[map[key] || key] = value;
  }
  return result;
}

function toDB(obj) {
  if (!obj) return null;
  const map = {
    bodegaId: "bodega_id",
    itemId: "item_id",
    createdAt: "created_at",
    updatedAt: "updated_at",
    fechaDevolucion: "fecha_devolucion",
  };
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    // No enviar campos que Supabase genera solo
    if (key === "id" || key === "createdAt" || key === "updatedAt") continue;
    result[map[key] || key] = value;
  }
  return result;
}

// ══════════════════════════════════════════════
//  Items CRUD
// ══════════════════════════════════════════════

export async function getAllItems() {
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) { console.error("getAllItems:", error); return []; }
  return data.map(toApp);
}

export async function getItemById(id) {
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return toApp(data);
}

export async function insertItem(item) {
  const row = toDB(item);
  const { data, error } = await supabase
    .from("items")
    .insert(row)
    .select()
    .single();
  if (error) { console.error("insertItem:", error); return null; }
  return toApp(data);
}

export async function updateItem(id, updates) {
  const row = toDB(updates);
  const { data, error } = await supabase
    .from("items")
    .update(row)
    .eq("id", id)
    .select()
    .single();
  if (error) { console.error("updateItem:", error); return null; }
  return toApp(data);
}

export async function deleteItem(id) {
  // Primero eliminar préstamos asociados (cascade)
  await supabase.from("prestamos").delete().eq("item_id", id);
  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) { console.error("deleteItem:", error); return false; }
  return true;
}

// ══════════════════════════════════════════════
//  Bodegas CRUD
// ══════════════════════════════════════════════

export async function getAllBodegas() {
  const { data, error } = await supabase
    .from("bodegas")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) { console.error("getAllBodegas:", error); return []; }
  return data.map(toApp);
}

export async function insertBodega(bodega) {
  const { data, error } = await supabase
    .from("bodegas")
    .insert({ nombre: bodega.nombre, ubicacion: bodega.ubicacion || "" })
    .select()
    .single();
  if (error) { console.error("insertBodega:", error); return null; }
  return toApp(data);
}

export async function deleteBodega(id) {
  const { error } = await supabase.from("bodegas").delete().eq("id", id);
  if (error) { console.error("deleteBodega:", error); return false; }
  return true;
}

// ══════════════════════════════════════════════
//  Préstamos CRUD
// ══════════════════════════════════════════════

export async function getAllPrestamos() {
  const { data, error } = await supabase
    .from("prestamos")
    .select("*")
    .order("fecha", { ascending: false });
  if (error) { console.error("getAllPrestamos:", error); return []; }
  return data.map(toApp);
}

export async function getPrestamosByItem(itemId) {
  const { data, error } = await supabase
    .from("prestamos")
    .select("*")
    .eq("item_id", itemId);
  if (error) return [];
  return data.map(toApp);
}

export async function insertPrestamo(prestamo) {
  const row = {
    item_id: prestamo.itemId,
    persona: prestamo.persona,
    cantidad: Number(prestamo.cantidad),
    estado: "activo",
  };
  const { data, error } = await supabase
    .from("prestamos")
    .insert(row)
    .select()
    .single();
  if (error) { console.error("insertPrestamo:", error); return null; }
  return toApp(data);
}

export async function returnPrestamo(id) {
  const { data, error } = await supabase
    .from("prestamos")
    .update({ estado: "devuelto", fecha_devolucion: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();
  if (error) { console.error("returnPrestamo:", error); return null; }
  return toApp(data);
}

// ══════════════════════════════════════════════
//  Utilidades
// ══════════════════════════════════════════════

export async function resetAll() {
  await supabase.from("prestamos").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  await supabase.from("items").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  await supabase.from("bodegas").delete().neq("id", "00000000-0000-0000-0000-000000000000");
}

export async function seedDefaults() {
  const { data } = await supabase.from("bodegas").select("id").limit(1);
  if (!data || data.length === 0) {
    await supabase.from("bodegas").insert([
      { nombre: "Bodega Central" },
      { nombre: "Bodega Norte" },
      { nombre: "Bodega Sur" },
      { nombre: "Bodega Este" },
    ]);
  }
}
