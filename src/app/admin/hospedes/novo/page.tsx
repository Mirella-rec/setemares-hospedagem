import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { safeNext } from "@/lib/safe-next";
import { GuestForm } from "../guest-form";

export const metadata: Metadata = { title: "Novo hóspede" };

export default async function NovoHospedePage({ searchParams }: PageProps<"/admin/hospedes/novo">) {
  const { voltar } = await searchParams;
  const back = voltar ? safeNext(voltar, "") : undefined;
  return (
    <>
      <PageHeader title="Novo hóspede" />
      <GuestForm back={back || undefined} />
    </>
  );
}
