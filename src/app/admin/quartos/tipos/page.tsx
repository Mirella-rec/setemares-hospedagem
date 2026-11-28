import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatBRL } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Tipos de quarto" };

export default async function TiposPage() {
  const supabase = await createClient();
  const { data: types, error } = await supabase
    .from("room_types")
    .select("id, name, capacity, base_price, active, rooms(count)")
    .order("base_price");

  return (
    <>
      <PageHeader
        title="Tipos de quarto"
        description="Categorias exibidas no site, com capacidade e diária."
        actions={
          <Link href="/admin/quartos/tipos/novo" className={buttonVariants()}>
            Novo tipo
          </Link>
        }
      />
      {error && <p className="text-destructive">{error.message}</p>}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead className="text-right">Capacidade</TableHead>
            <TableHead className="text-right">Diária</TableHead>
            <TableHead className="text-right">Quartos</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {types?.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="font-medium">
                <Link href={`/admin/quartos/tipos/${t.id}`} className="hover:underline">
                  {t.name}
                </Link>
              </TableCell>
              <TableCell className="text-right tabular-nums">{t.capacity}</TableCell>
              <TableCell className="text-right tabular-nums">{formatBRL(t.base_price)}</TableCell>
              <TableCell className="text-right tabular-nums">{t.rooms[0]?.count ?? 0}</TableCell>
              <TableCell>
                <Badge variant={t.active ? "secondary" : "outline"}>{t.active ? "Ativo" : "Inativo"}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}
