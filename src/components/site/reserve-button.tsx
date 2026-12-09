"use client";

import { cn } from "@/lib/utils";
import { useBooking } from "./booking/booking-provider";

/** Botão "Reservar" usado nas seções: abre o calendário ou o modal, opcionalmente com cupom/datas. */
export function ReserveButton({
  children = "Reservar",
  className,
  coupon,
  checkIn,
  checkOut,
}: {
  children?: React.ReactNode;
  className?: string;
  coupon?: string | null;
  checkIn?: string | null;
  checkOut?: string | null;
}) {
  const { reserve, reserveWith } = useBooking();
  return (
    <button
      type="button"
      className={cn("btn-site", className)}
      onClick={(e) =>
        coupon || (checkIn && checkOut)
          ? reserveWith({ coupon, checkIn, checkOut }, e.currentTarget)
          : reserve(e.currentTarget)
      }
    >
      {children}
    </button>
  );
}
