import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { RoomForm } from "../room-form";

export const metadata: Metadata = { title: "Novo quarto" };

export default function NovoQuartoPage() {
  return (
    <>
      <PageHeader title="Novo quarto" />
      <RoomForm />
    </>
  );
}
