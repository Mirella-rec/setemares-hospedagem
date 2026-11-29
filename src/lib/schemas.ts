import { z } from "zod";

/** Texto opcional: string vazia vira null. */
export const optionalText = (max = 500) =>
  z.string().trim().max(max).transform((v) => v || null);

/** Número opcional vindo de formulário: vazio vira undefined. */
export const optionalNumber = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === "" || v == null ? undefined : v), schema.optional());

/** Checkbox de formulário: "on" → true, ausente → false. */
export const checkbox = z.preprocess((v) => v === "on" || v === "true", z.boolean());

export const isoDate = z.iso.date({ error: "Data inválida" });

/** "Suíte Master" → "suite-master" */
export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const roomTypeSchema = z.object({
  name: z.string().trim().min(2, { error: "Informe o nome" }).max(80),
  slug: z
    .string()
    .trim()
    .transform((v) => slugify(v))
    .pipe(z.string().max(60)),
  description: optionalText(1000),
  beds: optionalText(80),
  area_m2: optionalNumber(z.coerce.number().int().min(1).max(1000)).transform((v) => v ?? null),
  highlight: optionalText(60),
  badge: optionalText(30),
  sort_order: optionalNumber(z.coerce.number().int().min(0).max(999)).transform((v) => v ?? 0),
  capacity: z.coerce.number({ error: "Informe a capacidade" }).int().min(1, { error: "Mínimo 1" }).max(20),
  base_price: z.coerce.number({ error: "Informe a diária" }).min(0, { error: "Valor inválido" }),
  active: checkbox,
});

export const roomSchema = z.object({
  number: z.string().trim().min(1, { error: "Informe o número" }).max(20),
  room_type_id: z.uuid({ error: "Selecione o tipo" }),
  floor: optionalNumber(z.coerce.number().int().min(-5).max(100)).transform((v) => v ?? null),
  status: z.enum(["available", "maintenance", "inactive"]),
  notes: optionalText(),
});

export const guestSchema = z.object({
  full_name: z.string().trim().min(2, { error: "Informe o nome" }).max(150),
  document: optionalText(30),
  email: z
    .string()
    .trim()
    .transform((v) => v || null)
    .pipe(z.email({ error: "E-mail inválido" }).nullable()),
  phone: optionalText(30),
  birth_date: z
    .string()
    .transform((v) => v || null)
    .pipe(isoDate.nullable()),
  notes: optionalText(1000),
});

export const staffReservationSchema = z
  .object({
    guest_id: z.uuid({ error: "Selecione o hóspede" }),
    room_id: z.uuid({ error: "Selecione o quarto" }),
    check_in: isoDate,
    check_out: isoDate,
    adults: z.coerce.number().int().min(1, { error: "Mínimo 1 adulto" }).max(20),
    children: z.coerce.number().int().min(0).max(20).default(0),
    total_amount: optionalNumber(z.coerce.number().min(0, { error: "Valor inválido" })),
    status: z.enum(["pending", "confirmed"]),
    notes: optionalText(1000),
  })
  .refine((v) => v.check_out > v.check_in, {
    error: "O check-out deve ser depois do check-in",
    path: ["check_out"],
  });
