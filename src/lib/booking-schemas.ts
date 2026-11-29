import { z } from "zod";
import { isISODate } from "./pricing";

const isoDate = z.string().refine(isISODate, { error: "Data inválida" });

export const stayFields = {
  checkIn: isoDate,
  checkOut: isoDate,
  adults: z.coerce.number().int().min(1, { error: "É preciso ao menos 1 adulto" }).max(10),
  children: z.coerce.number().int().min(0).max(10).default(0),
};

const checkOutAfterCheckIn = (v: { checkIn: string; checkOut: string }) => v.checkOut > v.checkIn;
const datesIssue = { error: "O check-out deve ser depois do check-in", path: ["checkOut"] };

export const availabilityQuerySchema = z
  .object({
    from: isoDate,
    to: isoDate,
    guests: z.coerce.number().int().min(1).max(10).default(2),
  })
  .refine((v) => v.to > v.from, { error: "Intervalo inválido", path: ["to"] });

export const quoteRequestSchema = z
  .object({
    ...stayFields,
    coupon: z.string().trim().max(20).optional(),
  })
  .refine(checkOutAfterCheckIn, datesIssue);

export const ARRIVAL_WINDOWS = ["14h às 16h", "16h às 18h", "18h às 20h", "Após as 20h", "Ainda não sei"] as const;

/** Telefone brasileiro: (00) 00000-0000 → só dígitos, 10 ou 11 (ou com 55 na frente). */
const whatsapp = z
  .string()
  .transform((v) => v.replace(/\D/g, ""))
  .refine((v) => /^(55)?\d{10,11}$/.test(v), { error: "Informe um WhatsApp válido com DDD" });

export const bookingRequestSchema = z
  .object({
    ...stayFields,
    roomType: z.string().trim().min(1).max(60),
    rate: z.enum(["flex", "pix"]),
    coupon: z.string().trim().max(20).optional(),
    name: z.string().trim().min(3, { error: "Informe seu nome completo" }).max(120),
    email: z.email({ error: "Informe um e-mail válido" }).max(160),
    whatsapp,
    arrival: z.enum(ARRIVAL_WINDOWS).optional(),
    notes: z.string().trim().max(500).optional(),
    acceptPolicy: z.literal(true, { error: "É preciso aceitar a política de cancelamento" }),
    /** Honeypot: deve chegar vazio. */
    website: z.string().max(0).optional(),
  })
  .refine(checkOutAfterCheckIn, datesIssue);

export type BookingRequest = z.infer<typeof bookingRequestSchema>;
export type QuoteRequest = z.infer<typeof quoteRequestSchema>;
