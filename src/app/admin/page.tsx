import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { createClient } from "@/lib/supabase/server";

function today() {
  // Data local de São Paulo no formato YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const d = today();

  const [rooms, checkIns, checkOuts, occupied, pending] = await Promise.all([
    supabase.from("rooms").select("*", { count: "exact", head: true }).eq("status", "available"),
    supabase.from("reservations").select("*", { count: "exact", head: true }).eq("check_in", d).in("status", ["confirmed", "pending"]),
    supabase.from("reservations").select("*", { count: "exact", head: true }).eq("check_out", d).eq("status", "checked_in"),
    supabase.from("reservations").select("*", { count: "exact", head: true }).eq("status", "checked_in"),
    supabase.from("reservations").select("*", { count: "exact", head: true }).eq("status", "pending"),
  ]);

  const stats = [
    { label: "Check-ins hoje", value: checkIns.count },
    { label: "Check-outs hoje", value: checkOuts.count },
    { label: "Quartos ocupados", value: `${occupied.count ?? 0} / ${rooms.count ?? 0}` },
    { label: "Reservas pendentes", value: pending.count },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="Visão geral do dia" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader>
              <CardDescription>{s.label}</CardDescription>
              <CardTitle className="text-3xl tabular-nums">{s.value ?? 0}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>
    </>
  );
}
