import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { reservationStatusLabel } from "@/lib/format";
import type { ReservationStatus } from "@/lib/reservations";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { ReservationsList, type ReservationRow } from "./reservations-list";

export const metadata: Metadata = { title: "Reservas" };

const filters = ["pending", "confirmed", "checked_in", "checked_out", "rejected", "cancelled", "expired"] as const;

export default async function AdminReservasPage({ searchParams }: PageProps<"/admin/reservas">) {
  const { status, erro } = await searchParams;
  const active = filters.find((f) => f === status) as ReservationStatus | undefined;

  const supabase = await createClient();
  let query = supabase
    .from("reservations")
    .select("id, code, source, check_in, check_out, adults, children, total_amount, status, guests(full_name), rooms(number, room_types(name))")
    .order("check_in", { ascending: false })
    .limit(200);
  if (active) query = query.eq("status", active);
  const { data: reservations, error } = await query;

  const rows: ReservationRow[] = (reservations ?? []).map((r) => ({
    id: r.id,
    code: r.code,
    guestName: r.guests?.full_name ?? "Hóspede",
    roomName: r.rooms?.room_types?.name ?? r.rooms?.number ?? "—",
    checkIn: r.check_in,
    checkOut: r.check_out,
    people: r.adults + r.children,
    total: r.total_amount,
    status: r.status,
  }));

  return (
    <>
      <PageHeader
        title="Reservas"
        actions={
          <Link href="/admin/reservas/nova" className={buttonVariants()}>
            Nova reserva
          </Link>
        }
      />
      <nav className="mb-4 flex flex-wrap gap-1 text-sm">
        {[undefined, ...filters].map((f) => (
          <Link
            key={f ?? "todas"}
            href={f ? `/admin/reservas?status=${f}` : "/admin/reservas"}
            className={cn(
              "rounded-md px-3 py-1.5 text-muted-foreground hover:bg-muted",
              active === f && "bg-muted font-medium text-foreground",
            )}
          >
            {f ? reservationStatusLabel[f] : "Todas"}
          </Link>
        ))}
      </nav>
      {typeof erro === "string" && (
        <p role="alert" className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {erro}
        </p>
      )}
      {error && <p className="text-destructive">{error.message}</p>}
      <ReservationsList rows={rows} />
    </>
  );
}
