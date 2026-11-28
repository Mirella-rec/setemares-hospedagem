import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatBRL, roomStatusLabel } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Quartos" };

export default async function AdminQuartosPage() {
  const supabase = await createClient();
  const { data: rooms, error } = await supabase
    .from("rooms")
    .select("id, number, floor, status, room_types(name, capacity, base_price)")
    .order("number");

  return (
    <>
      <PageHeader title="Quartos" />
      {error && <p className="text-destructive">{error.message}</p>}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Número</TableHead>
            <TableHead>Andar</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead className="text-right">Capacidade</TableHead>
            <TableHead className="text-right">Diária</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rooms?.map((room) => (
            <TableRow key={room.id}>
              <TableCell className="font-medium">{room.number}</TableCell>
              <TableCell>{room.floor ?? "—"}</TableCell>
              <TableCell>{room.room_types?.name}</TableCell>
              <TableCell className="text-right tabular-nums">{room.room_types?.capacity}</TableCell>
              <TableCell className="text-right tabular-nums">
                {room.room_types && formatBRL(room.room_types.base_price)}
              </TableCell>
              <TableCell>
                <Badge variant={room.status === "available" ? "secondary" : "outline"}>
                  {roomStatusLabel[room.status]}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}
