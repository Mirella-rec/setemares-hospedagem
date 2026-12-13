import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, Field, SubmitButton } from "@/components/form/action-form";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { PageHeader } from "@/components/page-header";
import { Textarea } from "@/components/ui/textarea";
import { formatBRL, todayISO } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { createReservation } from "../actions";

export const metadata: Metadata = { title: "Nova reserva" };

export default async function NovaReservaPage({ searchParams }: PageProps<"/admin/reservas/nova">) {
  const { hospede } = await searchParams;
  const supabase = await createClient();
  const [{ data: guests }, { data: rooms }] = await Promise.all([
    supabase.from("guests").select("id, full_name, document").order("full_name").limit(1000),
    supabase
      .from("rooms")
      .select("id, number, room_types(name, capacity, base_price)")
      .eq("status", "available")
      .order("number"),
  ]);

  return (
    <>
      <PageHeader title="Nova reserva" description="O valor total é calculado pela diária do quarto se não for informado." />
      <ActionForm action={createReservation} className="max-w-2xl">
        <Field name="guest_id" label="Hóspede">
          <div className="flex gap-2">
            <NativeSelect
              // A key recria o campo quando o hóspede da URL muda (o Next preserva o estado da página ao voltar)
              key={typeof hospede === "string" ? hospede : "vazio"}
              id="guest_id"
              name="guest_id"
              defaultValue={typeof hospede === "string" ? hospede : ""}
              required
              className="flex-1"
            >
              <NativeSelectOption value="" disabled>Selecione…</NativeSelectOption>
              {guests?.map((g) => (
                <NativeSelectOption key={g.id} value={g.id}>
                  {g.full_name}{g.document ? ` · ${g.document}` : ""}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <Link
              href={`/admin/hospedes/novo?voltar=${encodeURIComponent("/admin/reservas/nova")}`}
              className={buttonVariants({ variant: "outline" })}
            >
              Novo hóspede
            </Link>
          </div>
        </Field>
        <Field name="room_id" label="Quarto">
          <NativeSelect id="room_id" name="room_id" defaultValue="" required className="w-full">
            <NativeSelectOption value="" disabled>Selecione…</NativeSelectOption>
            {rooms?.map((r) => (
              <NativeSelectOption key={r.id} value={r.id}>
                {r.number} · {r.room_types?.name} — até {r.room_types?.capacity} pessoas,{" "}
                {r.room_types && formatBRL(r.room_types.base_price)}/noite
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="check_in" label="Check-in">
            <Input id="check_in" name="check_in" type="date" defaultValue={todayISO()} required />
          </Field>
          <Field name="check_out" label="Check-out">
            <Input id="check_out" name="check_out" type="date" required />
          </Field>
          <Field name="adults" label="Adultos">
            <Input id="adults" name="adults" type="number" min={1} defaultValue={2} required />
          </Field>
          <Field name="children" label="Crianças">
            <Input id="children" name="children" type="number" min={0} defaultValue={0} />
          </Field>
          <Field name="total_amount" label="Valor total (R$)" hint="Deixe em branco para calcular automaticamente.">
            <Input id="total_amount" name="total_amount" type="number" min={0} step="0.01" />
          </Field>
          <Field name="status" label="Status inicial">
            <NativeSelect id="status" name="status" defaultValue="confirmed" className="w-full">
              <NativeSelectOption value="confirmed">Confirmada</NativeSelectOption>
              <NativeSelectOption value="pending">Aguardando aprovação</NativeSelectOption>
            </NativeSelect>
          </Field>
        </div>
        <Field name="notes" label="Observações">
          <Textarea id="notes" name="notes" />
        </Field>
        <div>
          <SubmitButton>Criar reserva</SubmitButton>
        </div>
      </ActionForm>
    </>
  );
}
