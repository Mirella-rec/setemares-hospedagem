import type { Metadata } from "next";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { AddButton } from "@/components/add-button";
import { PageHeader } from "@/components/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatBRL, roomStatusLabel } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Quartos" };

export default async function AdminQuartosPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rooms")
    .select("id, number, status, room_types(name, capacity, base_price, sort_order)");

  // Mesma ordem do site
  const rooms = [...(data ?? [])].sort(
    (a, b) =>
      (a.room_types?.sort_order ?? 0) - (b.room_types?.sort_order ?? 0) ||
      (a.room_types?.name ?? a.number).localeCompare(b.room_types?.name ?? b.number, "pt-BR"),
  );

  return (
    <>
      <PageHeader
        title="Quartos"
        actions={
          <AddButton href="/admin/quartos/novo">Novo quarto</AddButton>
        }
      />
      {error && <p className="text-destructive">{error.message}</p>}

      {/* Celular: cards (a tabela cortava o nome) */}
      <ul className="grid gap-2 sm:hidden">
        {rooms.map((room) => (
          <li key={room.id}>
            <Link
              href={`/admin/quartos/${room.id}`}
              className="flex items-center gap-3 rounded-lg border p-3 active:bg-muted"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{room.room_types?.name ?? room.number}</p>
                <p className="text-sm text-muted-foreground">
                  {room.room_types && formatBRL(room.room_types.base_price)}/noite · até {room.room_types?.capacity} pessoas
                </p>
              </div>
              <Badge variant={room.status === "available" ? "secondary" : "outline"}>
                {roomStatusLabel[room.status]}
              </Badge>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                <Pencil className="size-3.5" aria-hidden /> Editar
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="hidden sm:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Quarto</TableHead>
              <TableHead className="text-right">Capacidade</TableHead>
              <TableHead className="text-right">Diária</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rooms.map((room) => (
              <TableRow key={room.id} className="relative cursor-pointer">
                <TableCell className="font-medium">
                  {/* O link cobre a linha inteira */}
                  <Link href={`/admin/quartos/${room.id}`} className="after:absolute after:inset-0 hover:underline">
                    {room.room_types?.name ?? room.number}
                  </Link>
                </TableCell>
                <TableCell className="text-right tabular-nums">{room.room_types?.capacity}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {room.room_types && formatBRL(room.room_types.base_price)}
                </TableCell>
                <TableCell>
                  <Badge variant={room.status === "available" ? "secondary" : "outline"}>
                    {roomStatusLabel[room.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {/* relative z-10: fica acima do link que cobre a linha */}
                  <Link
                    href={`/admin/quartos/${room.id}`}
                    className={buttonVariants({ variant: "outline", size: "sm", className: "relative z-10" })}
                    aria-label={`Editar ${room.room_types?.name ?? room.number}`}
                  >
                    <Pencil /> Editar
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {rooms.length === 0 && !error && (
        <p className="py-6 text-center text-muted-foreground">Nenhum quarto cadastrado.</p>
      )}
    </>
  );
}
