"use client";

import { useEffect, useState } from "react";
import type { CalendarDay } from "@/lib/availability";
import type { DayMap } from "@/lib/calendar";

// Cache em memória por intervalo + hóspedes (evita refazer a consulta ao trocar de mês)
const cache = new Map<string, CalendarDay[]>();

/** Disponibilidade e preço por noite em [from, to) para o calendário. */
export function useAvailability(from: string, to: string, guests: number, enabled: boolean) {
  const key = `${from}|${to}|${guests}`;
  const [result, setResult] = useState<{ key: string; days: CalendarDay[]; error: string | null } | null>(
    () => (cache.has(key) ? { key, days: cache.get(key)!, error: null } : null),
  );

  useEffect(() => {
    if (!enabled || cache.has(key)) return;
    const ctrl = new AbortController();
    fetch(`/api/availability?from=${from}&to=${to}&guests=${guests}`, { signal: ctrl.signal })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Erro ao carregar as tarifas");
        cache.set(key, data.days);
        setResult({ key, days: data.days, error: null });
      })
      .catch((err: Error) => {
        if (err.name !== "AbortError") setResult({ key, days: [], error: "Não foi possível carregar as tarifas." });
      });
    return () => ctrl.abort();
  }, [key, from, to, guests, enabled]);

  const current = cache.has(key) ? { days: cache.get(key)!, error: null } : result?.key === key ? result : null;
  const days: DayMap = new Map((current?.days ?? []).map((d) => [d.date, d]));
  return { days, loading: !current, error: current?.error ?? null };
}

/** Limpa o cache (ex.: depois de um pedido, para refletir as datas bloqueadas). */
export function clearAvailabilityCache() {
  cache.clear();
}
