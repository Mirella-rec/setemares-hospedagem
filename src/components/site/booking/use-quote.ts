"use client";

import { useCallback, useEffect, useState } from "react";
import type { QuoteResponse } from "@/lib/booking-server";

type Params = { checkIn: string; checkOut: string; adults: number; children: number; coupon: string };
type Result = { key: string; data: QuoteResponse | null; error: string | null };

/** Cotação por acomodação para o modal (POST /api/quote). */
export function useQuote(params: Params | null) {
  const [version, setVersion] = useState(0);
  const body = params ? JSON.stringify(params) : null;
  const key = `${body}#${version}`;
  const [result, setResult] = useState<Result | null>(null);
  // Mantém a última cotação na tela enquanto a nova carrega (ex.: ao aplicar cupom)
  const [last, setLast] = useState<QuoteResponse | null>(null);

  useEffect(() => {
    if (!body) return;
    const ctrl = new AbortController();
    fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      signal: ctrl.signal,
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Não foi possível carregar as tarifas.");
        setResult({ key, data, error: null });
        setLast(data);
      })
      .catch((err: Error) => {
        if (err.name !== "AbortError") {
          setResult({ key, data: null, error: err.message || "Não foi possível carregar as tarifas." });
        }
      });
    return () => ctrl.abort();
  }, [body, key]);

  const current = result?.key === key ? result : null;
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  return {
    data: current?.data ?? last,
    loading: !current,
    error: current?.error ?? null,
    refresh,
  };
}
