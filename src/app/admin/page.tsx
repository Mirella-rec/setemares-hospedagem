import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { ReservationStatusBadge } from "@/components/reservation-status-badge";
import { formatDate, todayISO } from "@/lib/format";
import type { ReservationStatus } from "@/lib/reservations";
import { createClient } from "@/lib/supabase/server";

const listSelect = "id, check_in, check_out, status, guests(full_name), rooms(number)" as const;

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const d = todayISO();

  const [rooms, occupied, pending, arrivals, departures] = await Promise.all([
    supabase.from("rooms").select("*", { count: "exact", head: true }).eq("status", "available"),
    supabase.from("reservations").select("*", { count: "exact", head: true }).eq("status", "checked_in"),
    supabase.from("reservations").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("reservations").select(listSelect).eq("check_in", d).in("status", ["pending", "confirmed", "checked_in"]).order("check_in"),
    // Saídas: quem deveria sair hoje ou já passou da data e ainda está hospedado
    supabase.from("reservations").select(listSelect).lte("check_out", d).eq("status", "checked_in").order("check_out"),
  ]);

  const stats = [
    { label: "Chegadas hoje", value: arrivals.data?.length ?? 0 },
    { label: "Saídas pendentes", value: departures.data?.length ?? 0 },
    { label: "Quartos ocupados", value: `${occupied.count ?? 0} / ${rooms.count ?? 0}` },
    { label: "Aguardando aprovação", value: pending.count ?? 0, href: "/admin/reservas?status=pending" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description={`Hoje, ${formatDate(d)}`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader>
              <CardDescription>
                {s.href ? <Link href={s.href} className="hover:underline">{s.label}</Link> : s.label}
              </CardDescription>
              <CardTitle className="text-3xl tabular-nums">{s.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <ReservationList title="Chegadas de hoje" empty="Nenhuma chegada prevista." items={arrivals.data} />
        <ReservationList title="Saídas pendentes" empty="Nenhuma saída pendente." items={departures.data} showCheckOut />
      </div>
    </>
  );
}

type Item = {
  id: string;
  check_in: string;
  check_out: string;
  status: ReservationStatus;
  guests: { full_name: string } | null;
  rooms: { number: string } | null;
};

function ReservationList({
  title,
  empty,
  items,
  showCheckOut,
}: {
  title: string;
  empty: string;
  items: Item[] | null;
  showCheckOut?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {!items?.length ? (
          <p className="text-sm text-muted-foreground">{empty}</p>
        ) : (
          <ul className="divide-y">
            {items.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/admin/reservas/${r.id}`}
                  className="flex items-center justify-between gap-3 py-2 text-sm hover:bg-muted/50"
                >
                  <span>
                    <span className="font-medium">Quarto {r.rooms?.number}</span>
                    <span className="text-muted-foreground"> · {r.guests?.full_name}</span>
                    {showCheckOut && (
                      <span className="text-muted-foreground"> · saída {formatDate(r.check_out)}</span>
                    )}
                  </span>
                  <ReservationStatusBadge status={r.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
