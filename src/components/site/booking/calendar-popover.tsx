"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  WEEKDAY_INITIALS,
  addMonths,
  checkoutWindow,
  dayState,
  longDate,
  monthGrid,
  monthLabel,
  monthStart,
  nextSelection,
  plural,
  shortDate,
} from "@/lib/calendar";
import { todayISO } from "@/lib/format";
import { addDays, nightsBetween } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { ResponsivePanel } from "../responsive-panel";
import { MOBILE_QUERY, useMediaQuery } from "../use-media-query";
import { useBooking } from "./booking-provider";
import { useAvailability } from "./use-availability";

export function CalendarPopover({ anchor }: { anchor: React.RefObject<HTMLElement | null> }) {
  const { state, close } = useBooking();
  const choosingOut = Boolean(state.checkIn && !state.checkOut);

  let description = choosingOut ? "Escolha a data de check-out" : "Escolha a data de check-in";
  if (state.checkIn && state.checkOut) {
    description = `${plural(nightsBetween(state.checkIn, state.checkOut), "noite", "noites")} · ${shortDate(state.checkIn)} → ${shortDate(state.checkOut)}`;
  }

  return (
    <ResponsivePanel
      open={state.open === "calendar"}
      onClose={close}
      anchor={anchor}
      returnFocus={state.origin}
      title="Quando você vem?"
      description={description}
      mobile="full"
      initialFocus={() =>
        document.querySelector<HTMLElement>('[data-date][aria-pressed="true"]') ??
        document.querySelector<HTMLElement>("[data-date]:not([aria-disabled])")
      }
    >
      {state.open === "calendar" && <CalendarBody />}
    </ResponsivePanel>
  );
}

function CalendarBody() {
  const { state, setDates, open, close } = useBooking();
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const today = todayISO();
  const firstMonth = monthStart(today);
  const monthsShown = isMobile ? 1 : 2;

  const [view, setView] = useState(() => {
    const start = monthStart(state.checkIn ?? today);
    return start < firstMonth ? firstMonth : start;
  });
  const pendingFocus = useRef<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const guests = state.adults + state.children;
  const { days, loading, error } = useAvailability(view, addMonths(view, monthsShown), guests, true);
  const months = Array.from({ length: monthsShown }, (_, i) => addMonths(view, i));
  const lastVisible = addDays(addMonths(view, monthsShown), -1);

  // Depois de trocar de mês pelo teclado, foca o dia de destino
  useEffect(() => {
    if (!pendingFocus.current) return;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${pendingFocus.current}"]`)?.focus();
    pendingFocus.current = null;
  }, [view]);

  const minNightsHint =
    state.checkIn && !state.checkOut
      ? (() => {
          const win = checkoutWindow(state.checkIn, days);
          const min = nightsBetween(state.checkIn, win.min);
          return min > 1 ? `Estadia mínima de ${min} noites a partir de ${shortDate(state.checkIn)}` : null;
        })()
      : null;

  function select(date: string) {
    const next = nextSelection(date, state.checkIn, state.checkOut);
    setDates(next.checkIn, next.checkOut);
    // Intervalo completo: fecha (ou volta ao modal, se veio do "Alterar")
    if (next.checkOut) {
      if (state.resume) open("modal", state.origin);
      else close();
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const current = (e.target as HTMLElement).dataset.date;
    if (!current) return;
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!delta) return;
    e.preventDefault();
    const target = addDays(current, delta);
    if (target < today && target < current) return;
    if (target < view) {
      pendingFocus.current = target;
      setView(addMonths(view, -1));
    } else if (target > lastVisible) {
      pendingFocus.current = target;
      setView(addMonths(view, 1));
    } else {
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${target}"]`)?.focus();
    }
  }

  return (
    <div className="tab:w-[640px]">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setView(addMonths(view, -1))}
          disabled={view <= firstMonth}
          aria-label="Mês anterior"
          className="inline-flex size-9 items-center justify-center rounded-full hover:bg-sand disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="size-5" />
        </button>
        <p aria-live="polite" className="min-h-5 text-center text-sm text-coral">
          {minNightsHint}
        </p>
        <button
          type="button"
          onClick={() => setView(addMonths(view, 1))}
          aria-label="Próximo mês"
          className="inline-flex size-9 items-center justify-center rounded-full hover:bg-sand"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div ref={gridRef} onKeyDown={onKeyDown} className="grid gap-8 tab:grid-cols-2" aria-busy={loading}>
        {months.map((month) => (
          <div key={month}>
            <h3 className="mb-3 text-center font-serif text-xl capitalize">{monthLabel(month)}</h3>
            <div role="grid" aria-label={monthLabel(month)}>
              <div role="row" className="grid grid-cols-7 pb-1">
                {WEEKDAY_INITIALS.map((d, i) => (
                  <span key={i} role="columnheader" className="text-center text-[11px] font-medium text-mut">
                    {d}
                  </span>
                ))}
              </div>
              {monthGrid(month).map((week, wi) => (
                <div role="row" key={wi} className="grid grid-cols-7">
                  {week.map((date, di) =>
                    date ? (
                      <DayButton
                        key={date}
                        date={date}
                        today={today}
                        loading={loading}
                        onSelect={select}
                        {...dayState(date, today, days, state.checkIn, state.checkOut)}
                      />
                    ) : (
                      <span key={di} role="gridcell" />
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {error && <p className="mt-3 text-sm text-err">{error} As datas ainda podem ser escolhidas.</p>}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-mut">
          <span>Valores por noite, a partir de</span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-coral" aria-hidden /> Alta temporada
          </span>
          <span>— Esgotado</span>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-site text-ink hover:bg-sand" onClick={() => setDates(null, null)}>
            Limpar
          </button>
          <button
            type="button"
            className="btn-site bg-ink text-white hover:bg-ink2"
            disabled={!state.checkIn || !state.checkOut}
            onClick={() => open("modal", state.origin)}
          >
            Ver tarifas
          </button>
        </div>
      </div>
    </div>
  );
}

type DayButtonProps = ReturnType<typeof dayState> & {
  date: string;
  today: string;
  loading: boolean;
  onSelect: (date: string) => void;
};

function DayButton({
  date,
  disabled,
  reason,
  isCheckIn,
  isCheckOut,
  inRange,
  isToday,
  isPast,
  soldOut,
  price,
  high,
  loading,
  onSelect,
}: DayButtonProps) {
  const selected = isCheckIn || isCheckOut;
  const status = isCheckIn
    ? "check-in selecionado"
    : isCheckOut
      ? "check-out selecionado"
      : disabled
        ? `indisponível${reason ? `: ${reason}` : ""}`
        : "disponível";
  const label = [longDate(date), price && !isPast ? `R$ ${price}` : null, status].filter(Boolean).join(", ");

  return (
    <div role="gridcell" className={cn("py-0.5", inRange && "bg-sand2", isCheckIn && "rounded-l-sm", isCheckOut && "rounded-r-sm")}>
      <button
        type="button"
        data-date={date}
        aria-label={label}
        aria-disabled={disabled || undefined}
        aria-pressed={selected}
        title={reason ?? undefined}
        onClick={() => !disabled && onSelect(date)}
        className={cn(
          "relative mx-auto flex h-12 w-full max-w-12 flex-col items-center justify-center rounded-sm text-[15px] leading-none transition-colors",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sea",
          selected && "bg-ink text-white",
          !selected && !disabled && "hover:bg-sand",
          disabled && !selected && "cursor-not-allowed text-mut/45",
          soldOut && !selected && !isPast && "line-through",
        )}
      >
        {isToday && <span className="absolute top-1 size-1 rounded-full bg-coral" aria-hidden />}
        <span>{Number(date.slice(8))}</span>
        <span
          className={cn(
            "mt-1 h-3 text-[10.5px] font-medium tabular-nums no-underline",
            selected ? "text-white/80" : high ? "text-coral" : "text-sea",
            disabled && !selected && "text-mut/45",
          )}
          aria-hidden
        >
          {isPast ? "" : soldOut ? "—" : loading ? "·" : (price ?? "")}
        </span>
      </button>
    </div>
  );
}
