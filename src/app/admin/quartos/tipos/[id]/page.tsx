import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { createClient } from "@/lib/supabase/server";
import { RoomTypeForm } from "../../room-type-form";

export const metadata: Metadata = { title: "Editar tipo de quarto" };

export default async function EditarTipoPage({ params }: PageProps<"/admin/quartos/tipos/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: roomType } = await supabase.from("room_types").select("*").eq("id", id).maybeSingle();
  if (!roomType) notFound();

  return (
    <>
      <PageHeader title={roomType.name} />
      <RoomTypeForm roomType={roomType} />
    </>
  );
}
