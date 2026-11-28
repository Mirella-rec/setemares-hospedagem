import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { RoomTypeForm } from "../../room-type-form";

export const metadata: Metadata = { title: "Novo tipo de quarto" };

export default function NovoTipoPage() {
  return (
    <>
      <PageHeader title="Novo tipo de quarto" />
      <RoomTypeForm />
    </>
  );
}
