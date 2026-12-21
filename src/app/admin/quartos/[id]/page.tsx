import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { createClient } from "@/lib/supabase/server";
import { RoomForm } from "../room-form";

export const metadata: Metadata = { title: "Editar quarto" };

export default async function EditarQuartoPage({ params }: PageProps<"/admin/quartos/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: room } = await supabase.from("rooms").select("*, room_types(*)").eq("id", id).maybeSingle();
  if (!room) notFound();

  return (
    <>
      <PageHeader title={room.room_types?.name ?? room.number} backHref="/admin/quartos" backLabel="Voltar para os quartos" />
      <RoomForm room={room} />
    </>
  );
}
