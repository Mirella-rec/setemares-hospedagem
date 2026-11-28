import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { createClient } from "@/lib/supabase/server";
import { RoomForm } from "../room-form";

export const metadata: Metadata = { title: "Editar quarto" };

export default async function EditarQuartoPage({ params }: PageProps<"/admin/quartos/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: room }, { data: roomTypes }] = await Promise.all([
    supabase.from("rooms").select("*").eq("id", id).maybeSingle(),
    supabase.from("room_types").select("id, name").order("name"),
  ]);
  if (!room) notFound();

  return (
    <>
      <PageHeader title={`Quarto ${room.number}`} />
      <RoomForm room={room} roomTypes={roomTypes ?? []} />
    </>
  );
}
