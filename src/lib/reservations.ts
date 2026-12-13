import type { Enums } from "@/types/database";

export type ReservationStatus = Enums<"reservation_status">;

/**
 * Status que a equipe pode definir manualmente.
 * pending é a entrada (aguardando aprovação); expired e deposit_paid só existem em pedidos antigos.
 */
export type TransitionTarget = Exclude<ReservationStatus, "pending" | "expired" | "deposit_paid">;

/** Transições de status permitidas: destino → origens aceitas. */
export const statusTransitions: Record<TransitionTarget, { from: ReservationStatus[]; label: string }> = {
  confirmed: { from: ["pending", "deposit_paid"], label: "Aprovar reserva" },
  rejected: { from: ["pending"], label: "Recusar reserva" },
  checked_in: { from: ["confirmed"], label: "Fazer check-in" },
  checked_out: { from: ["checked_in"], label: "Fazer check-out" },
  cancelled: { from: ["deposit_paid", "confirmed"], label: "Cancelar reserva" },
};

/** Transições que encerram a reserva e pedem confirmação antes. */
export const destructiveTransitions = ["rejected", "cancelled"] as const satisfies TransitionTarget[];

export function nextStatuses(current: ReservationStatus) {
  return (Object.keys(statusTransitions) as TransitionTarget[]).filter((to) =>
    statusTransitions[to].from.includes(current),
  );
}
