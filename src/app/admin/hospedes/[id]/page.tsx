import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatBRL, formatDate, reservationStatusLabel } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { GuestForm } from "../guest-form";

export const metadata: Metadata = { title: "Hóspede" };

export default async function HospedePage({ params }: PageProps<"/admin/hospedes/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: guest }, { data: reservations }] = await Promise.all([
    supabase.from("guests").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("reservations")
      .select("id, check_in, check_out, total_amount, status, rooms(number)")
      .eq("guest_id", id)
      .order("check_in", { ascending: false }),
  ]);
  if (!guest) notFound();

  return (
    <>
      <PageHeader
        title={guest.full_name}
        description={guest.profile_id ? "Possui conta no site" : "Cadastrado pela recepção"}
        actions={
          <Link href={`/admin/reservas/nova?hospede=${guest.id}`} className={buttonVariants()}>
            Nova reserva
          </Link>
        }
      />
      <div className="grid gap-10 xl:grid-cols-2">
        <GuestForm guest={guest} />
        <section>
          <h2 className="mb-3 font-medium">Reservas</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quarto</TableHead>
                <TableHead>Período</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reservations?.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <Link href={`/admin/reservas/${r.id}`} className="hover:underline">
                      {r.rooms?.number}
                    </Link>
                  </TableCell>
                  <TableCell>{formatDate(r.check_in)} → {formatDate(r.check_out)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatBRL(r.total_amount)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{reservationStatusLabel[r.status]}</Badge>
                  </TableCell>
                </TableRow>
              ))}
              {reservations?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    Nenhuma reserva.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </section>
      </div>
    </>
  );
}
