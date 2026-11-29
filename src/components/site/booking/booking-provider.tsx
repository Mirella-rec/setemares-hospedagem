"use client";

import { createContext, use, useEffect, useMemo, useReducer, useRef } from "react";
import { todayISO } from "@/lib/format";
import { isISODate } from "@/lib/pricing";

export type Panel = "calendar" | "guests" | "modal" | null;

export type BookingState = {
  checkIn: string | null;
  checkOut: string | null;
  adults: number;
  children: number;
  coupon: string;
  open: Panel;
  /** Ao abrir o calendário pela barra, qual campo originou (para o foco voltar a ele). */
  origin: HTMLElement | null;
};

type Action =
  | { type: "dates"; checkIn: string | null; checkOut: string | null }
  | { type: "guests"; adults: number; children: number }
  | { type: "coupon"; coupon: string }
  | { type: "open"; panel: Panel; origin?: HTMLElement | null }
  | { type: "hydrate"; state: Partial<BookingState> };

export type BookingSettings = { maxGuests: number };

const initial: BookingState = {
  checkIn: null,
  checkOut: null,
  adults: 2,
  children: 0,
  coupon: "",
  open: null,
  origin: null,
};

function reducer(state: BookingState, action: Action): BookingState {
  switch (action.type) {
    case "dates":
      return { ...state, checkIn: action.checkIn, checkOut: action.checkOut };
    case "guests":
      return { ...state, adults: action.adults, children: action.children };
    case "coupon":
      return { ...state, coupon: action.coupon.toUpperCase().replace(/\s+/g, "") };
    case "open":
      return { ...state, open: action.panel, origin: action.origin ?? (action.panel ? state.origin : null) };
    case "hydrate":
      return { ...state, ...action.state };
  }
}

type BookingContextValue = {
  state: BookingState;
  settings: BookingSettings;
  setDates: (checkIn: string | null, checkOut: string | null) => void;
  setGuests: (adults: number, children: number) => void;
  setCoupon: (coupon: string) => void;
  open: (panel: Exclude<Panel, null>, origin?: HTMLElement | null) => void;
  close: () => void;
  /** "Reservar": abre o calendário se faltam datas, senão o modal. */
  reserve: (origin?: HTMLElement | null) => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

const STORAGE_KEY = "csm:busca";

/** Lê ?in&out&adultos&criancas&cupom (e os nomes antigos check_in/check_out/guests). */
function fromUrl(params: URLSearchParams, settings: BookingSettings): Partial<BookingState> {
  const out: Partial<BookingState> = {};
  const checkIn = params.get("in") ?? params.get("check_in");
  const checkOut = params.get("out") ?? params.get("check_out");
  if (checkIn && isISODate(checkIn) && checkIn >= todayISO()) {
    out.checkIn = checkIn;
    if (checkOut && isISODate(checkOut) && checkOut > checkIn) out.checkOut = checkOut;
  }
  const adults = Number(params.get("adultos") ?? params.get("guests"));
  const children = Number(params.get("criancas"));
  if (adults >= 1) out.adults = Math.min(adults, settings.maxGuests);
  if (children >= 0 && (out.adults ?? 2) + children <= settings.maxGuests) out.children = children || 0;
  const coupon = params.get("cupom");
  if (coupon) out.coupon = coupon.toUpperCase().slice(0, 20);
  return out;
}

export function BookingProvider({
  settings,
  children,
}: {
  settings: BookingSettings;
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, initial);
  const hydrated = useRef(false);

  // Estado inicial: URL (links de campanha) tem prioridade; senão, a última busca salva
  useEffect(() => {
    const fromQuery = fromUrl(new URLSearchParams(window.location.search), settings);
    let restored: Partial<BookingState> = fromQuery;
    if (!Object.keys(fromQuery).length) {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
        if (saved) restored = fromUrl(new URLSearchParams(saved), settings);
      } catch {
        // localStorage indisponível: segue com o padrão
      }
    }
    dispatch({ type: "hydrate", state: restored });
    hydrated.current = true;
  }, [settings]);

  // Sincroniza a busca com a URL (sem navegação) e guarda as preferências
  useEffect(() => {
    if (!hydrated.current) return;
    const params = new URLSearchParams(window.location.search);
    for (const k of ["in", "out", "adultos", "criancas", "cupom", "check_in", "check_out", "guests"]) params.delete(k);
    if (state.checkIn) params.set("in", state.checkIn);
    if (state.checkOut) params.set("out", state.checkOut);
    if (state.adults !== 2) params.set("adultos", String(state.adults));
    if (state.children) params.set("criancas", String(state.children));
    if (state.coupon) params.set("cupom", state.coupon);
    const query = params.toString();
    const url = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, "", url);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(query));
    } catch {
      // ignora
    }
  }, [state.checkIn, state.checkOut, state.adults, state.children, state.coupon]);

  const value = useMemo<BookingContextValue>(
    () => ({
      state,
      settings,
      setDates: (checkIn, checkOut) => dispatch({ type: "dates", checkIn, checkOut }),
      setGuests: (adults, children) => dispatch({ type: "guests", adults, children }),
      setCoupon: (coupon) => dispatch({ type: "coupon", coupon }),
      open: (panel, origin) => dispatch({ type: "open", panel, origin }),
      close: () => dispatch({ type: "open", panel: null }),
      reserve: (origin) =>
        dispatch({
          type: "open",
          panel: state.checkIn && state.checkOut ? "modal" : "calendar",
          origin,
        }),
    }),
    [state, settings],
  );

  return <BookingContext value={value}>{children}</BookingContext>;
}

export function useBooking() {
  const ctx = use(BookingContext);
  if (!ctx) throw new Error("useBooking precisa estar dentro de <BookingProvider>");
  return ctx;
}
