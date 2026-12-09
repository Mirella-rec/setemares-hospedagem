"use client";

import { CalendarDays, Tag, Users } from "lucide-react";
import { useRef } from "react";
import { brDate, guestsLabel, plural, shortDate } from "@/lib/calendar";
import { site } from "@/content/site";
import { nightsBetween } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useBooking } from "./booking-provider";
import { CalendarPopover } from "./calendar-popover";
import { GuestsPopover } from "./guests-popover";

export function BookingBar({ className }: { className?: string }) {
  const { state, open, reserve, setCoupon } = useBooking();
  const anchor = useRef<HTMLDivElement>(null);
  const guestsAnchor = useRef<HTMLButtonElement>(null);
  const { checkIn, checkOut, adults, children } = state;

  const summary =
    checkIn && checkOut
      ? `${plural(nightsBetween(checkIn, checkOut), "noite", "noites")} · ${brDate(checkIn)} a ${brDate(checkOut)} · ${guestsLabel(adults, children)}`
      : "Selecione as datas para ver as tarifas e a disponibilidade";

  return (
    <section id="busca" aria-label="Buscar disponibilidade" className={cn("overflow-hidden rounded-2xl bg-white text-ink shadow-[0_10px_40px_rgba(12,53,83,0.14)]", className)}>
      <div className="flex items-center justify-between gap-4 bg-navy px-5 py-3 text-white">
        <span className="eyebrow text-sun">Reserve direto</span>
        <span className="font-serif text-lg italic">Melhor tarifa garantida</span>
      </div>

      <div ref={anchor} className="grid grid-cols-2 border-b border-line">
        <Field
          icon={CalendarDays}
          label="Check-in"
          value={checkIn ? shortDate(checkIn) : null}
          onClick={(e) => {
            // Trocar o check-in recomeça a seleção
            open("calendar", e.currentTarget);
          }}
          className="border-r border-b border-line"
        />
        <Field
          icon={CalendarDays}
          label="Check-out"
          value={checkOut ? shortDate(checkOut) : null}
          onClick={(e) => open("calendar", e.currentTarget)}
          className="border-b border-line"
        />
        <Field
          ref={guestsAnchor}
          icon={Users}
          label="Hóspedes"
          value={guestsLabel(adults, children)}
          onClick={(e) => open("guests", e.currentTarget)}
          className="border-r border-line"
        />
        <label className="flex cursor-text items-center gap-3 px-4 py-3 focus-within:bg-sand">
          <Tag className="size-5 shrink-0 text-sea" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-medium uppercase tracking-[2px] text-mut">Cupom</span>
            <input
              value={state.coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder="Opcional"
              maxLength={20}
              autoComplete="off"
              className="w-full bg-transparent text-[15px] uppercase outline-none placeholder:normal-case placeholder:text-mut/70"
            />
          </span>
        </label>
      </div>

      <button type="button" className="btn-site btn-ink w-full" onClick={(e) => reserve(e.currentTarget)}>
        Reservar
      </button>

      <div className="flex flex-col gap-1 px-5 py-3 text-[13px] desk:flex-row desk:items-center desk:justify-between">
        <p aria-live="polite" className={checkIn && checkOut ? "text-ink" : "text-mut"}>
          {summary}
        </p>
        <p className="text-mut">
          Reservando direto: sem taxas de plataforma ·{" "}
          <span className="font-bold text-sea">{site.booking.directCouponLabel}</span>
        </p>
      </div>

      <CalendarPopover anchor={anchor} />
      <GuestsPopover anchor={guestsAnchor} />
    </section>
  );
}

function Field({
  icon: Icon,
  label,
  value,
  onClick,
  className,
  ref,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | null;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  ref?: React.Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-sand focus-visible:bg-sand focus-visible:outline-none",
        className,
      )}
    >
      <Icon className="size-5 shrink-0 text-sea" aria-hidden />
      <span className="min-w-0">
        <span className="block text-[10.5px] font-medium uppercase tracking-[2px] text-mut">{label}</span>
        <span className={cn("block truncate text-[15px]", !value && "text-mut")}>{value ?? "Selecione"}</span>
      </span>
    </button>
  );
}
