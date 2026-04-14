import { useCallback, useContext, useMemo } from "react";
import { AppContext } from "../state/AppContext";
import * as ACT from "../state/actions";
import * as DB from "../db/InventarioDB";
import * as Svc from "../services/InventarioService";

export function useInventario() {
  const { state, dispatch } = useContext(AppContext);

  // ── Utilidades ──

  const toast = useCallback(
    (msg, type = "success") => {
      dispatch({ type: ACT.TOAST, payload: { msg, type } });
      setTimeout(() => dispatch({ type: ACT.TOAST, payload: null }), 2800);
    },
    [dispatch]
  );

  const refresh = useCallback(async () => {
    const [items, bodegas, prestamos] = await Promise.all([
      DB.getAllItems(),
      DB.getAllBodegas(),
      DB.getAllPrestamos(),
    ]);
    dispatch({ type: ACT.LOAD, payload: { items, bodegas, prestamos } });
  }, [dispatch]);

  // ── Items ──

  const addItem = useCallback(
    async (data) => {
      const errors = Svc.validarItem(data);
      if (errors.length) {
        toast(errors[0], "error");
        return false;
      }
      await DB.insertItem({ ...data, cantidad: Number(data.cantidad) });
      await refresh();
      toast("Artículo agregado");
      return true;
    },
    [refresh, toast]
  );

  const updateItem = useCallback(
    async (id, data) => {
      const errors = Svc.validarItem(data);
      if (errors.length) {
        toast(errors[0], "error");
        return false;
      }
      await DB.updateItem(id, { ...data, cantidad: Number(data.cantidad) });
      await refresh();
      toast("Artículo actualizado");
      return true;
    },
    [refresh, toast]
  );

  const deleteItem = useCallback(
    async (id) => {
      await DB.deleteItem(id);
      await refresh();
      toast("Artículo eliminado", "warn");
    },
    [refresh, toast]
  );

  // ── Bodegas ──

  const addBodega = useCallback(
    async (data) => {
      if (!data.nombre?.trim()) {
        toast("Nombre obligatorio", "error");
        return false;
      }
      const exists = state.bodegas.some(
        (b) => b.nombre.toLowerCase() === data.nombre.trim().toLowerCase()
      );
      if (exists) {
        toast("Ya existe esa bodega", "error");
        return false;
      }
      await DB.insertBodega(data);
      await refresh();
      toast("Bodega creada");
      return true;
    },
    [refresh, toast, state.bodegas]
  );

  const deleteBodega = useCallback(
    async (id) => {
      if (state.items.some((i) => i.bodegaId === id)) {
        toast("Tiene artículos asignados", "error");
        return false;
      }
      await DB.deleteBodega(id);
      await refresh();
      toast("Bodega eliminada", "warn");
      return true;
    },
    [refresh, toast, state.items]
  );

  // ── Préstamos ──

  const addPrestamo = useCallback(
    async (data) => {
      const item = state.items.find((i) => i.id === data.itemId);
      if (!item) {
        toast("Artículo no encontrado", "error");
        return false;
      }
      const activos = state.prestamos.filter((p) => p.estado === "activo");
      const disp = Svc.calcularDisponible(item, activos);
      const errors = Svc.validarPrestamo(data, disp);
      if (errors.length) {
        toast(errors[0], "error");
        return false;
      }
      await DB.insertPrestamo({ ...data, cantidad: Number(data.cantidad) });
      await refresh();
      toast(`Préstamo registrado a ${data.persona}`);
      return true;
    },
    [refresh, toast, state.items, state.prestamos]
  );

  const returnPrestamo = useCallback(
    async (id) => {
      await DB.returnPrestamo(id);
      await refresh();
      toast("Devolución registrada");
    },
    [refresh, toast]
  );

  // ── Reset ──

  const resetAll = useCallback(async () => {
    await DB.resetAll();
    await DB.seedDefaults();
    await refresh();
    toast("Datos reiniciados", "warn");
  }, [refresh, toast]);

  // ── Datos derivados (memoizados) ──

  const prestamosActivos = useMemo(
    () => state.prestamos.filter((p) => p.estado === "activo"),
    [state.prestamos]
  );

  const stats = useMemo(
    () => Svc.generarEstadisticas(state.items, state.prestamos, state.bodegas),
    [state.items, state.prestamos, state.bodegas]
  );

  const getDisponible = useCallback(
    (item) => Svc.calcularDisponible(item, prestamosActivos),
    [prestamosActivos]
  );

  const getEstado = useCallback(
    (item) => Svc.obtenerEstado(item, prestamosActivos),
    [prestamosActivos]
  );

  const getBodega = useCallback(
    (id) => state.bodegas.find((b) => b.id === id)?.nombre || "—",
    [state.bodegas]
  );

  const filteredItems = useMemo(() => {
    const { search, status, bodega, categoria } = state.filters;
    return state.items.filter((i) => {
      if (search && !i.nombre.toLowerCase().includes(search.toLowerCase()) && !(i.codigo || "").toLowerCase().includes(search.toLowerCase())) return false;
      if (bodega !== "all" && i.bodegaId !== bodega) return false;
      if (categoria !== "all" && i.categoria !== categoria) return false;
      const d = getDisponible(i);
      if (status === "disponible" && d === 0) return false;
      if (status === "parcial" && !(d > 0 && d < i.cantidad)) return false;
      if (status === "agotado" && d !== 0) return false;
      return true;
    });
  }, [state.items, state.filters, getDisponible]);

  return {
    state,
    dispatch,
    refresh,
    toast,
    addItem,
    updateItem,
    deleteItem,
    addBodega,
    deleteBodega,
    addPrestamo,
    returnPrestamo,
    resetAll,
    stats,
    getDisponible,
    getEstado,
    getBodega,
    filteredItems,
    prestamosActivos,
  };
}
