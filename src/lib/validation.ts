import { z } from "zod";

const isoDate = z.iso.date({ error: "Data inválida" });

export const stayQuerySchema = z
  .object({
    check_in: isoDate,
    check_out: isoDate,
    guests: z.coerce.number().int().min(1).max(10).default(2),
  })
  .refine((v) => v.check_out > v.check_in, {
    error: "O check-out deve ser depois do check-in",
    path: ["check_out"],
  });

export const reservationSchema = z
  .object({
    room_type_id: z.uuid(),
    check_in: isoDate,
    check_out: isoDate,
    adults: z.coerce.number().int().min(1).max(10),
    children: z.coerce.number().int().min(0).max(10).default(0),
    notes: z.string().trim().max(500).optional(),
  })
  .refine((v) => v.check_out > v.check_in, {
    error: "O check-out deve ser depois do check-in",
    path: ["check_out"],
  });
