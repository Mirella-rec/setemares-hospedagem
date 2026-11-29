import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { createClient } from "@/lib/supabase/server";
import { RoomForm } from "../room-form";

export const metadata: Metadata = { title: "Novo quarto" };

export default async function NovoQuartoPage() {
  const supabase = await createClient();
  const { data: roomTypes } = await supabase.from("room_types").select("id, name").order("name");
  return (
    <>
      <PageHeader title="Novo quarto" />
      <RoomForm roomTypes={roomTypes ?? []} />
    </>
  );
}
