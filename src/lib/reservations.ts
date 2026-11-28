import type { Enums } from "@/types/database";

export type ReservationStatus = Enums<"reservation_status">;

/** Transições de status permitidas: destino → origens aceitas. */
export const statusTransitions: Record<
  Exclude<ReservationStatus, "pending">,
  { from: ReservationStatus[]; label: string }
> = {
  confirmed: { from: ["pending"], label: "Confirmar reserva" },
  checked_in: { from: ["confirmed"], label: "Fazer check-in" },
  checked_out: { from: ["checked_in"], label: "Fazer check-out" },
  cancelled: { from: ["pending", "confirmed"], label: "Cancelar reserva" },
};

export function nextStatuses(current: ReservationStatus) {
  return (Object.keys(statusTransitions) as (keyof typeof statusTransitions)[]).filter((to) =>
    statusTransitions[to].from.includes(current),
  );
}
