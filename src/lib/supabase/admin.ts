import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { SUPABASE_URL } from "./env";

/**
 * Cliente com a chave secreta (ignora RLS). Só no servidor: pedidos do site,
 * disponibilidade e catálogo. Nunca importe em Client Components.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("Defina SUPABASE_SECRET_KEY (veja .env.local.example)");
  return createClient<Database>(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
