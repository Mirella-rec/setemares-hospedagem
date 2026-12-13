"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  destructiveTransitions,
  nextStatuses,
  statusTransitions,
  type ReservationStatus,
  type TransitionTarget,
} from "@/lib/reservations";
import { updateReservationStatus } from "./actions";

const isDestructive = (to: TransitionTarget) => (destructiveTransitions as readonly TransitionTarget[]).includes(to);

const confirmLabel: Partial<Record<TransitionTarget, string>> = {
  rejected: "Confirmar recusa",
  cancelled: "Confirmar cancelamento",
};

/**
 * Botões de mudança de status. Recusar e cancelar pedem uma segunda confirmação.
 * `compact` é a versão da lista de reservas (botões menores e rótulos curtos).
 */
export function StatusActions({
  id,
  status,
  compact = false,
}: {
  id: string;
  status: ReservationStatus;
  compact?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState<TransitionTarget | null>(null);
  const options = nextStatuses(status);

  if (options.length === 0) return null;

  const size = compact ? "sm" : "default";
  const label = (to: TransitionTarget) =>
    compact ? statusTransitions[to].label.replace(/ reserva$/, "") : statusTransitions[to].label;
  const run = (to: TransitionTarget) =>
    startTransition(() => updateReservationStatus(id, to, compact ? "list" : "detail"));

  if (confirming) {
    return (
      <div className="flex flex-wrap gap-2">
        <Button size={size} variant="destructive" disabled={pending} onClick={() => run(confirming)}>
          {confirmLabel[confirming] ?? label(confirming)}
        </Button>
        <Button size={size} variant="ghost" disabled={pending} onClick={() => setConfirming(null)}>
          Voltar
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options
        .filter((to) => !isDestructive(to))
        .map((to) => (
          <Button key={to} size={size} disabled={pending} onClick={() => run(to)}>
            {label(to)}
          </Button>
        ))}
      {options.filter(isDestructive).map((to) => (
        <Button key={to} size={size} variant="outline" disabled={pending} onClick={() => setConfirming(to)}>
          {label(to)}
        </Button>
      ))}
    </div>
  );
}
