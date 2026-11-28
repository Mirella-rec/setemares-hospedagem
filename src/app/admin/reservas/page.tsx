import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatBRL, formatDate, reservationStatusLabel } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Reservas" };

export default async function AdminReservasPage() {
  const supabase = await createClient();
  const { data: reservations, error } = await supabase
    .from("reservations")
    .select("id, check_in, check_out, adults, children, total_amount, status, guests(full_name), rooms(number, room_types(name))")
    .order("check_in", { ascending: false })
    .limit(100);

  return (
    <>
      <PageHeader title="Reservas" description="Últimas 100 reservas" />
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
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reservations?.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="font-medium">{r.guests?.full_name}</TableCell>
              <TableCell>
                {r.rooms?.number} <span className="text-muted-foreground">· {r.rooms?.room_types?.name}</span>
              </TableCell>
              <TableCell>{formatDate(r.check_in)}</TableCell>
              <TableCell>{formatDate(r.check_out)}</TableCell>
              <TableCell className="text-right tabular-nums">{r.adults + r.children}</TableCell>
              <TableCell className="text-right tabular-nums">{formatBRL(r.total_amount)}</TableCell>
              <TableCell>
                <Badge variant={r.status === "cancelled" ? "destructive" : "secondary"}>
                  {reservationStatusLabel[r.status]}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
          {reservations?.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">
                Nenhuma reserva.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </>
  );
}
