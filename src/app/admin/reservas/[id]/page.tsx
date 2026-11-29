import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { ReservationStatusBadge } from "@/components/reservation-status-badge";
import { formatBRL, formatDate, formatDateTime, nightsBetween } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { StatusActions } from "../status-actions";

export const metadata: Metadata = { title: "Reserva" };

export default async function ReservaPage({ params, searchParams }: PageProps<"/admin/reservas/[id]">) {
  const [{ id }, { erro }] = await Promise.all([params, searchParams]);
  const supabase = await createClient();
  const { data: r } = await supabase
    .from("reservations")
    .select("*, guests(id, full_name, email, phone, document), rooms(number, room_types(name))")
    .eq("id", id)
    .maybeSingle();
  if (!r) notFound();

  const nights = nightsBetween(r.check_in, r.check_out);

  return (
    <>
      <PageHeader
        title={`${r.code ? `${r.code} · ` : "Reserva · "}Quarto ${r.rooms?.number}`}
        description={<ReservationStatusBadge status={r.status} />}
      />
      {typeof erro === "string" && (
        <p role="alert" className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {erro}
        </p>
      )}
      <div className="mb-6">
        <StatusActions id={r.id} status={r.status} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Estadia</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Quarto</dt>
              <dd>{r.rooms?.number} · {r.rooms?.room_types?.name}</dd>
              <dt className="text-muted-foreground">Check-in</dt>
              <dd>{formatDate(r.check_in)}</dd>
              <dt className="text-muted-foreground">Check-out</dt>
              <dd>{formatDate(r.check_out)} ({nights} {nights === 1 ? "noite" : "noites"})</dd>
              <dt className="text-muted-foreground">Hóspedes</dt>
              <dd>{r.adults} adulto(s), {r.children} criança(s)</dd>
              <dt className="text-muted-foreground">Total</dt>
              <dd className="font-medium">{formatBRL(r.total_amount)}</dd>
              {r.rate && (
                <>
                  <dt className="text-muted-foreground">Tarifa</dt>
                  <dd>
                    {r.rate === "pix" ? "Pix Antecipado (pagamento integral)" : "Flexível"}
                    {r.deposit !== null && r.rate === "flex" && (
                      <> · sinal {formatBRL(r.deposit)}, restante {formatBRL(r.total_amount - r.deposit)} no check-in</>
                    )}
                  </dd>
                </>
              )}
              {r.coupon_code && (
                <>
                  <dt className="text-muted-foreground">Cupom</dt>
                  <dd>{r.coupon_code}</dd>
                </>
              )}
              <dt className="text-muted-foreground">Origem</dt>
              <dd>
                {r.source === "site" ? "Pedido pelo site" : "Criada pelo painel"}
                {r.status === "pending" && r.expires_at && (
                  <> · segura as datas até {formatDateTime(r.expires_at)}</>
                )}
              </dd>
              {r.arrival_window && (
                <>
                  <dt className="text-muted-foreground">Chegada</dt>
                  <dd>{r.arrival_window}</dd>
                </>
              )}
              {r.notes && (
                <>
                  <dt className="text-muted-foreground">Observações</dt>
                  <dd className="whitespace-pre-wrap">{r.notes}</dd>
                </>
              )}
            </dl>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Hóspede</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Nome</dt>
              <dd>
                <Link href={`/admin/hospedes/${r.guests?.id}`} className="hover:underline">
                  {r.guests?.full_name}
                </Link>
              </dd>
              <dt className="text-muted-foreground">Documento</dt>
              <dd>{r.guests?.document ?? "—"}</dd>
              <dt className="text-muted-foreground">E-mail</dt>
              <dd>{r.guests?.email ?? "—"}</dd>
              <dt className="text-muted-foreground">Telefone</dt>
              <dd>{r.guests?.phone ?? "—"}</dd>
            </dl>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
