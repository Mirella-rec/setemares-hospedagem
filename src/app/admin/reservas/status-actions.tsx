"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { nextStatuses, statusTransitions, type ReservationStatus } from "@/lib/reservations";
import { updateReservationStatus } from "./actions";

export function StatusActions({ id, status }: { id: string; status: ReservationStatus }) {
  const [pending, startTransition] = useTransition();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const options = nextStatuses(status);

  if (options.length === 0) return null;

  const run = (to: (typeof options)[number]) =>
    startTransition(() => updateReservationStatus(id, to));

  return (
    <div className="flex flex-wrap gap-2">
      {options
        .filter((to) => to !== "cancelled")
        .map((to) => (
          <Button key={to} disabled={pending} onClick={() => run(to)}>
            {statusTransitions[to].label}
          </Button>
        ))}
      {options.includes("cancelled") &&
        (confirmCancel ? (
          <>
            <Button variant="destructive" disabled={pending} onClick={() => run("cancelled")}>
              Confirmar cancelamento
            </Button>
            <Button variant="ghost" disabled={pending} onClick={() => setConfirmCancel(false)}>
              Voltar
            </Button>
          </>
        ) : (
          <Button variant="outline" disabled={pending} onClick={() => setConfirmCancel(true)}>
            Cancelar reserva
          </Button>
        ))}
    </div>
  );
}
