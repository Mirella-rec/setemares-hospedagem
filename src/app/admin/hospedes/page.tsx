import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Hóspedes" };

export default async function AdminHospedesPage({ searchParams }: PageProps<"/admin/hospedes">) {
  const { q } = await searchParams;
  const term = typeof q === "string" ? q.trim() : "";

  const supabase = await createClient();
  let query = supabase
    .from("guests")
    .select("id, full_name, document, email, phone")
    .order("full_name")
    .limit(200);
  if (term) {
    // Remove caracteres que têm significado na sintaxe de filtros do PostgREST
    const safe = term.replace(/[,()*%]/g, " ");
    query = query.or(`full_name.ilike.%${safe}%,email.ilike.%${safe}%,document.ilike.%${safe}%`);
  }
  const { data: guests, error } = await query;

  return (
    <>
      <PageHeader
        title="Hóspedes"
        actions={
          <Link href="/admin/hospedes/novo" className={buttonVariants()}>
            Novo hóspede
          </Link>
        }
      />
      <form className="mb-4 max-w-sm">
        <Input name="q" type="search" placeholder="Buscar por nome, e-mail ou documento" defaultValue={term} />
      </form>
      {error && <p className="text-destructive">{error.message}</p>}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Documento</TableHead>
            <TableHead>E-mail</TableHead>
            <TableHead>Telefone</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {guests?.map((g) => (
            <TableRow key={g.id}>
              <TableCell className="font-medium">
                <Link href={`/admin/hospedes/${g.id}`} className="hover:underline">
                  {g.full_name}
                </Link>
              </TableCell>
              <TableCell>{g.document ?? "—"}</TableCell>
              <TableCell>{g.email ?? "—"}</TableCell>
              <TableCell>{g.phone ?? "—"}</TableCell>
            </TableRow>
          ))}
          {guests?.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                {term ? "Nenhum hóspede encontrado." : "Nenhum hóspede cadastrado."}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </>
  );
}
