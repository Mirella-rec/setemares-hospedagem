import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBRL, formatDate, reservationStatusLabel } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Minhas reservas" };

export default function MinhasReservasPage({ searchParams }: PageProps<"/minhas-reservas">) {
  return (
    <div className="mx-auto grid max-w-3xl gap-6 px-4 py-12">
      <h1 className="text-3xl font-semibold">Minhas reservas</h1>
      <Suspense fallback={<p className="text-muted-foreground">Carregando…</p>}>
        <ReservationList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ReservationList({ searchParams }: Pick<PageProps<"/minhas-reservas">, "searchParams">) {
  const { nova } = await searchParams;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/login?next=/minhas-reservas");

  // RLS garante que só as reservas do próprio hóspede retornam
  const { data: reservations } = await supabase
    .from("reservations")
    .select("id, check_in, check_out, adults, children, total_amount, status, rooms(number, room_types(name))")
    .order("check_in", { ascending: false });

  return (
    <>
      {nova && (
        <p className="rounded-md border border-primary/30 bg-primary/5 p-3 text-sm">
          Reserva recebida! Ela ficará pendente até a confirmação da pousada.
        </p>
      )}
      {!reservations?.length && (
        <p className="text-muted-foreground">Você ainda não tem reservas.</p>
      )}
      {reservations?.map((r) => (
        <Card key={r.id}>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{r.rooms?.room_types?.name ?? "Quarto"}</CardTitle>
            <Badge variant={r.status === "cancelled" ? "destructive" : "secondary"}>
              {reservationStatusLabel[r.status]}
            </Badge>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {formatDate(r.check_in)} → {formatDate(r.check_out)} · {r.adults + r.children}{" "}
            hóspede(s) · <span className="text-foreground">{formatBRL(r.total_amount)}</span>
          </CardContent>
        </Card>
      ))}
    </>
  );
}
