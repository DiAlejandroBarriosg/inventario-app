import * as ACT from "./actions";

export const initialState = {
  loading: true,
  items: [],
  bodegas: [],
  prestamos: [],
  view: "dashboard",
  toast: null,
  modal: null,
  filters: {
    search: "",
    status: "all",
    bodega: "all",
    categoria: "all",
  },
};

export function appReducer(state, action) {
  switch (action.type) {
    case ACT.LOAD:
      return { ...state, ...action.payload, loading: false };
    case ACT.VIEW:
      return { ...state, view: action.payload };
    case ACT.TOAST:
      return { ...state, toast: action.payload };
    case ACT.MODAL:
      return { ...state, modal: action.payload };
    case ACT.FILTERS:
      return { ...state, filters: { ...state.filters, ...action.payload } };
    default:
      return state;
  }
}
