"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { getCatalog } from "@/lib/catalog";
import { quote } from "@/lib/pricing";
import { dbErrorMessage, zodErrorState, type FormState } from "@/lib/form-state";
import { statusTransitions } from "@/lib/reservations";
import { staffReservationSchema } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";

export async function createReservation(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireStaff();
  const parsed = staffReservationSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodErrorState(parsed.error);
  const input = parsed.data;

  const supabase = await createClient();
  const { data: room } = await supabase
    .from("rooms")
    .select("status, room_type_id, room_types(capacity, base_price)")
    .eq("id", input.room_id)
    .single();

  if (!room?.room_types) return { fieldErrors: { room_id: ["Quarto não encontrado"] } };
  if (room.status !== "available") {
    return { fieldErrors: { room_id: ["Este quarto está em manutenção ou inativo"] } };
  }
  if (input.adults + input.children > room.room_types.capacity) {
    return {
      fieldErrors: { adults: [`Capacidade máxima do quarto: ${room.room_types.capacity} pessoas`] },
    };
  }

  // Mesmo cálculo do site (temporada e fim de semana); a equipe pode sobrescrever.
  // A estadia mínima não se aplica a reservas feitas pela equipe.
  let total = input.total_amount;
  if (total === undefined) {
    const catalog = await getCatalog();
    const acc = catalog.accommodations.find((a) => a.id === room.room_type_id);
    total = acc
      ? quote(acc, input.check_in, input.check_out, { adults: input.adults, children: input.children }, null, catalog.ctx).total
      : 0;
  }

  const { data, error } = await supabase
    .from("reservations")
    .insert({
      guest_id: input.guest_id,
      room_id: input.room_id,
      check_in: input.check_in,
      check_out: input.check_out,
      adults: input.adults,
      children: input.children,
      total_amount: total,
      status: input.status,
      notes: input.notes,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) return { error: dbErrorMessage(error) };
  redirect(`/admin/reservas/${data.id}`);
}

export async function updateReservationStatus(
  id: string,
  to: keyof typeof statusTransitions,
  returnTo: "list" | "detail" = "detail",
): Promise<void> {
  await requireStaff();
  const transition = statusTransitions[to];
  if (!transition) throw new Error("Status inválido");

  const back = returnTo === "list" ? "/admin/reservas" : `/admin/reservas/${id}`;
  const supabase = await createClient();
  // O filtro por status de origem torna a transição atômica
  const { data, error } = await supabase
    .from("reservations")
    .update({ status: to })
    .eq("id", id)
    .in("status", transition.from)
    .select("id");

  if (error) redirect(`${back}?erro=${encodeURIComponent(dbErrorMessage(error))}`);
  if (!data?.length) {
    redirect(`${back}?erro=${encodeURIComponent("A reserva mudou de status. Atualize a página e tente novamente.")}`);
  }
  refresh();
}

/**
 * Exclui de vez um pedido recusado (não há como desfazer).
 * Só pedidos recusados podem ser excluídos; a RLS permite exclusão apenas a administradores.
 */
export async function deleteRejectedReservation(
  id: string,
  returnTo: "list" | "detail" = "list",
): Promise<{ error: string } | undefined> {
  const user = await requireStaff();
  if (user.role !== "admin") {
    return { error: "Somente administradores podem excluir reservas." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reservations")
    .delete()
    .eq("id", id)
    .eq("status", "rejected")
    .select("id");

  if (error) return { error: dbErrorMessage(error) };
  if (!data?.length) {
    return { error: "Não foi possível excluir: o pedido não existe mais ou não está recusado. Atualize a página." };
  }

  if (returnTo === "detail") redirect("/admin/reservas");
  refresh();
}
