import { useReducer, useEffect, useMemo } from "react";
import { AppContext } from "./state/AppContext";
import { appReducer, initialState } from "./state/reducer";
import * as ACT from "./state/actions";
import * as DB from "./db/InventarioDB";
import { useInventario } from "./hooks/useInventario";

// Layout
import Sidebar from "./components/layout/Sidebar";
import Toast from "./components/layout/Toast";

// Views
import DashboardView from "./components/dashboard/DashboardView";
import ItemsView from "./components/items/ItemsView";
import PrestamosView from "./components/prestamos/PrestamosView";
import BodegasView from "./components/bodegas/BodegasView";

// Modals
import ItemFormModal from "./components/items/ItemFormModal";
import DetailModal from "./components/items/DetailModal";
import LendFormModal from "./components/prestamos/LendFormModal";

// Styles
import "./styles/components.css";
import "./styles/sidebar.css";
import "./styles/dashboard.css";
import "./styles/table.css";
import "./styles/modal.css";

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const ctx = useMemo(() => ({ state, dispatch }), [state]);

  // Inicializar base de datos y cargar datos
  useEffect(() => {
    const init = async () => {
      await DB.seedDefaults();
      const [items, bodegas, prestamos] = await Promise.all([
        DB.getAllItems(),
        DB.getAllBodegas(),
        DB.getAllPrestamos(),
      ]);
      dispatch({ type: ACT.LOAD, payload: { items, bodegas, prestamos } });
    };
    init();
  }, []);

  if (state.loading) {
    return (
      <div className="loader">
        <div className="loader__spinner" />
        <p className="loader__text">Conectando a base de datos…</p>
      </div>
    );
  }

  return (
    <AppContext.Provider value={ctx}>
      <AppShell />
    </AppContext.Provider>
  );
}

// ── Shell interno (consume el contexto) ──

function AppShell() {
  const { state } = useInventario();
  const m = state.modal;

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <Toast />

        {/* Vistas principales */}
        {state.view === "dashboard" && <DashboardView />}
        {state.view === "items" && <ItemsView />}
        {state.view === "prestamos" && <PrestamosView />}
        {state.view === "bodegas" && <BodegasView />}

        {/* Modales */}
        {m === "addItem" && <ItemFormModal />}
        {m?.k === "edit" && <ItemFormModal item={m.it} />}
        {m?.k === "lend" && <LendFormModal item={m.it} />}
        {m?.k === "detail" && <DetailModal item={m.it} />}
      </main>
    </div>
  );
}
