import type { Enums } from "@/types/database";

export type ReservationStatus = Enums<"reservation_status">;

/** Status que podem ser definidos manualmente pela equipe (expired é automático). */
export type TransitionTarget = Exclude<ReservationStatus, "pending" | "expired">;

/** Transições de status permitidas: destino → origens aceitas. */
export const statusTransitions: Record<TransitionTarget, { from: ReservationStatus[]; label: string }> = {
  deposit_paid: { from: ["pending"], label: "Registrar sinal pago" },
  confirmed: { from: ["pending", "deposit_paid"], label: "Confirmar reserva" },
  checked_in: { from: ["confirmed"], label: "Fazer check-in" },
  checked_out: { from: ["checked_in"], label: "Fazer check-out" },
  cancelled: { from: ["pending", "deposit_paid", "confirmed"], label: "Cancelar reserva" },
};

export function nextStatuses(current: ReservationStatus) {
  return (Object.keys(statusTransitions) as TransitionTarget[]).filter((to) =>
    statusTransitions[to].from.includes(current),
  );
}
