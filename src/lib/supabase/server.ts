import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import type { Database } from "@/types/database";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";

/**
 * Cliente Supabase com a sessão do usuário (lê cookies).
 * Use em Server Components, Server Actions e Route Handlers.
 * Com Cache Components, o componente que chama isto precisa estar dentro de <Suspense>
 * (e não pode ser usado dentro de "use cache").
 */
export async function createClient() {
  // O Supabase usa Date.now() para validar o token; adia para o momento da requisição
  await connection();
  const cookieStore = await cookies();

  return createServerClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Chamado a partir de um Server Component: cookies são somente leitura.
          // O proxy.ts cuida de renovar a sessão.
        }
      },
    },
  });
}
