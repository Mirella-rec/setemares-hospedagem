"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { waLink } from "@/lib/whatsapp";
import { ResponsivePanel } from "../responsive-panel";
import { useBooking } from "./booking-provider";

export function GuestsPopover({ anchor }: { anchor: React.RefObject<HTMLElement | null> }) {
  const { state, close } = useBooking();
  return (
    <ResponsivePanel
      open={state.open === "guests"}
      onClose={close}
      anchor={anchor}
      returnFocus={state.origin}
      title="Quem vem?"
      className="tab:w-[360px]"
    >
      {state.open === "guests" && <GuestsBody />}
    </ResponsivePanel>
  );
}

function GuestsBody() {
  const { state, settings, setGuests, close } = useBooking();
  const [adults, setAdults] = useState(state.adults);
  const [children, setChildren] = useState(state.children);
  const full = adults + children >= settings.maxGuests;

  return (
    <div>
      <Stepper
        label="Adultos"
        hint="A partir de 12 anos"
        value={adults}
        min={1}
        canIncrease={!full}
        onChange={setAdults}
      />
      <Stepper
        label="Crianças"
        hint="De 0 a 11 anos"
        value={children}
        min={0}
        canIncrease={!full}
        onChange={setChildren}
      />
      <p className="mt-3 bg-sand px-3 py-2.5 text-[13px] leading-snug text-ink2">
        Nossas acomodações recebem até {settings.maxGuests} pessoas. Grupos maiores:{" "}
        <a href={waLink("grupo")} target="_blank" rel="noopener noreferrer" className="font-medium text-sea underline underline-offset-2">
          fale com a gente
        </a>
        .
      </p>
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          className="btn-site bg-ink text-white hover:bg-ink2"
          onClick={() => {
            setGuests(adults, children);
            close();
          }}
        >
          Aplicar
        </button>
      </div>
    </div>
  );
}

function Stepper({
  label,
  hint,
  value,
  min,
  canIncrease,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  canIncrease: boolean;
  onChange: (n: number) => void;
}) {
  const btn =
    "inline-flex size-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-line focus-visible:outline-2 focus-visible:outline-sea";
  return (
    <div className="flex items-center justify-between gap-6 border-b border-line py-3">
      <div>
        <p className="text-[15px]">{label}</p>
        <p className="text-xs text-mut">{hint}</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Remover ${label.toLowerCase()}`}>
          <Minus className="size-4" />
        </button>
        <span className="w-5 text-center tabular-nums" aria-live="polite" aria-label={`${value} ${label.toLowerCase()}`}>
          {value}
        </span>
        <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={!canIncrease} aria-label={`Adicionar ${label.toLowerCase()}`}>
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}
