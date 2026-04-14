import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://gvabikqmwomgvzzcirrr.supabase.co",      // Settings > API > Project URL
  "sb_publishable_rbWmYszwvLELe5Z94VLyBA_LHAYz6-z"  // Settings > API > anon/public key
);

// ── Items ──
export async function getAllItems() {
  const { data } = await supabase.from("items").select("*").order("created_at", { ascending: false });
  return data || [];
}

export async function insertItem(item) {
  const { data } = await supabase.from("items").insert(item).select().single();
  return data;
}

export async function updateItem(id, updates) {
  const { data } = await supabase.from("items").update(updates).eq("id", id).select().single();
  return data;
}

export async function deleteItem(id) {
  await supabase.from("prestamos").delete().eq("item_id", id);
  await supabase.from("items").delete().eq("id", id);
  return true;
}

// ── Bodegas ──
export async function getAllBodegas() {
  const { data } = await supabase.from("bodegas").select("*").order("created_at");
  return data || [];
}

export async function insertBodega(bodega) {
  const { data } = await supabase.from("bodegas").insert(bodega).select().single();
  return data;
}

export async function deleteBodega(id) {
  await supabase.from("bodegas").delete().eq("id", id);
  return true;
}

// ── Préstamos ──
export async function getAllPrestamos() {
  const { data } = await supabase.from("prestamos").select("*").order("fecha", { ascending: false });
  return data || [];
}

export async function insertPrestamo(prestamo) {
  const { data } = await supabase.from("prestamos").insert(prestamo).select().single();
  return data;
}

export async function returnPrestamo(id) {
  const { data } = await supabase.from("prestamos")
    .update({ estado: "devuelto", fecha_devolucion: new Date().toISOString() })
    .eq("id", id).select().single();
  return data;
}

// ── Utilidades ──
export async function resetAll() {
  await supabase.from("prestamos").delete().neq("id", "");
  await supabase.from("items").delete().neq("id", "");
}

export async function seedDefaults() {
  const { data } = await supabase.from("bodegas").select("id").limit(1);
  if (!data?.length) {
    await supabase.from("bodegas").insert([
      { nombre: "Bodega Central" },
      { nombre: "Bodega Norte" },
      { nombre: "Bodega Sur" },
      { nombre: "Bodega Este" },
    ]);
  }
}