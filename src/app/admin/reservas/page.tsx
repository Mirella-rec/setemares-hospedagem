import type { Metadata } from "next";
import Link from "next/link";
import { Eye } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { ReservationStatusBadge } from "@/components/reservation-status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatBRL, formatDate, reservationStatusLabel } from "@/lib/format";
import type { ReservationStatus } from "@/lib/reservations";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { StatusActions } from "./status-actions";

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
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Hóspede</TableHead>
            <TableHead>Quarto</TableHead>
            <TableHead>Check-in</TableHead>
            <TableHead>Check-out</TableHead>
            <TableHead className="text-right">Pessoas</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead className="text-center">Status</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reservations?.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="font-medium">
                <Link href={`/admin/reservas/${r.id}`} className="hover:underline">
                  {r.guests?.full_name}
                </Link>
                {r.code && <div className="font-mono text-xs text-muted-foreground">{r.code}</div>}
              </TableCell>
              <TableCell>
                {r.rooms?.number} <span className="text-muted-foreground">· {r.rooms?.room_types?.name}</span>
              </TableCell>
              <TableCell>{formatDate(r.check_in)}</TableCell>
              <TableCell>{formatDate(r.check_out)}</TableCell>
              <TableCell className="text-right tabular-nums">{r.adults + r.children}</TableCell>
              <TableCell className="text-right tabular-nums">{formatBRL(r.total_amount)}</TableCell>
              <TableCell className="text-center">
                <ReservationStatusBadge status={r.status} />
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-2">
                  {r.status === "pending" && <StatusActions id={r.id} status={r.status} compact />}
                  <Link
                    href={`/admin/reservas/${r.id}`}
                    className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                    aria-label={`Ver pedido de ${r.guests?.full_name ?? "hóspede"}`}
                    title="Ver pedido"
                  >
                    <Eye />
                  </Link>
                </div>
              </TableCell>
            </TableRow>
          ))}
          {reservations?.length === 0 && (
            <TableRow>
              <TableCell colSpan={8} className="text-center text-muted-foreground">
                Nenhuma reserva.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </>
  );
}
