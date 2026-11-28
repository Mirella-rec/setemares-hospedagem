import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Hóspedes" };

export default async function AdminHospedesPage() {
  const supabase = await createClient();
  const { data: guests, error } = await supabase
    .from("guests")
    .select("id, full_name, document, email, phone")
    .order("full_name")
    .limit(200);

  return (
    <>
      <PageHeader title="Hóspedes" />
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
              <TableCell className="font-medium">{g.full_name}</TableCell>
              <TableCell>{g.document ?? "—"}</TableCell>
              <TableCell>{g.email ?? "—"}</TableCell>
              <TableCell>{g.phone ?? "—"}</TableCell>
            </TableRow>
          ))}
          {guests?.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                Nenhum hóspede cadastrado.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </>
  );
}
