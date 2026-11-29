import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

/** Tipos de quarto ativos (dado público, cacheado no servidor). */
export async function getRoomTypes() {
  "use cache";
  cacheLife("minutes");
  cacheTag("room_types");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("room_types")
    .select("id, name, description, capacity, base_price, photos")
    .eq("active", true)
    .order("base_price");

  if (error) throw new Error(`Erro ao carregar quartos: ${error.message}`);
  return data;
}
