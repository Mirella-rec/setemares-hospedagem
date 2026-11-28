# Casa Sete Mares — Sistema de Hospedagem

Sistema de reservas e gestão para a pousada Casa Sete Mares.

- **Site público**: lista de quartos, consulta de disponibilidade e reserva online
- **Painel administrativo** (`/admin`): dashboard, reservas, quartos e hóspedes

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components, `proxy.ts`) + TypeScript
- Tailwind CSS 4 + [shadcn/ui](https://ui.shadcn.com)
- [Supabase](https://supabase.com): Postgres, Auth e RLS (`@supabase/ssr`)
- Zod para validação

## Pré-requisitos

- Node.js 20+
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) rodando (para o Supabase local)

## Desenvolvimento local

```bash
npm install
npm run db:start          # sobe o Supabase local (Docker); aplica migrations + seed
npx supabase status       # mostra URL e Publishable key
cp .env.local.example .env.local   # e preencha com os valores acima
npm run dev               # http://localhost:3000
```

- Supabase Studio: http://127.0.0.1:54323
- E-mails de teste (Mailpit): http://127.0.0.1:54324

### Usuários de teste (seed)

| E-mail                | Senha    | Papel |
| --------------------- | -------- | ----- |
| admin@example.com     | senha123 | admin |
| hospede@example.com   | senha123 | guest |

### Scripts

| Script              | O que faz                                              |
| ------------------- | ------------------------------------------------------ |
| `npm run db:start`  | Sobe o Supabase local                                  |
| `npm run db:stop`   | Para o Supabase local                                  |
| `npm run db:reset`  | Recria o banco local (migrations + `supabase/seed.sql`) |
| `npm run db:types`  | Regenera `src/types/database.ts` a partir do banco local |
| `npm run db:push`   | Aplica as migrations no projeto cloud vinculado        |
| `npm run typecheck` | Checagem de tipos                                      |

### Alterando o banco

```bash
npx supabase migration new nome_da_mudanca   # cria supabase/migrations/<ts>_nome_da_mudanca.sql
npm run db:reset                              # aplica localmente
npm run db:types                              # atualiza os tipos
```

## Supabase cloud

1. Crie um projeto em [supabase.com](https://supabase.com/dashboard).
2. Vincule e envie as migrations (o seed **não** é aplicado):
   ```bash
   npx supabase login
   npx supabase link --project-ref <ref-do-projeto>
   npm run db:push
   ```
3. Em **Authentication → URL Configuration**, defina o Site URL e adicione
   `https://<seu-dominio>/auth/callback` nas Redirect URLs.
4. Configure `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` no ambiente de deploy.
5. Promova o primeiro administrador pelo SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'voce@exemplo.com');
   ```

> O `next build` pré-renderiza a home e `/quartos` com dados do banco, então o Supabase precisa estar acessível durante o build.

## Estrutura

```
src/
  app/
    (public)/         site: home, /quartos, /reservar, /minhas-reservas
    (auth)/login/     login e cadastro
    admin/            painel (exige papel admin ou staff)
    auth/             callback de e-mail e signout
  components/         componentes compartilhados + ui/ (shadcn)
  lib/
    supabase/         clientes: server (cookies), client (browser), public (anônimo/cacheável), proxy
    auth.ts           getCurrentUser / requireStaff
    data/             consultas cacheadas
  proxy.ts            renova a sessão e protege /admin
  types/database.ts   tipos gerados do banco
supabase/
  migrations/         schema versionado
  seed.sql            dados de desenvolvimento
```

## Modelo de dados

- `profiles` — 1:1 com `auth.users`, com `role` (`admin` | `staff` | `guest`)
- `room_types` — categorias de quarto, capacidade e diária base
- `rooms` — quartos físicos e status
- `guests` — hóspedes (com ou sem conta)
- `reservations` — reservas; uma *exclusion constraint* impede sobreposição de datas no mesmo quarto

Funções RPC:
- `available_room_types(check_in, check_out, guests)` — disponibilidade (pública)
- `create_reservation(...)` — reserva pelo hóspede logado; preço e quarto são definidos no banco

Todas as tabelas têm RLS: o público lê quartos; hóspedes veem só os próprios dados; staff gerencia tudo.
