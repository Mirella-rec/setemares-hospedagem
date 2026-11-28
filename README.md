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
- Um projeto no [Supabase](https://supabase.com/dashboard) (não usamos banco local)

## Configuração

```bash
npm install
cp .env.local.example .env.local   # preencha com Project Settings → API Keys
npx supabase login                 # uma vez por máquina
npx supabase link --project-ref <ref-do-projeto>   # pede a senha do banco
npm run db:push                    # aplica as migrations no projeto
npm run db:types                   # gera src/types/database.ts a partir do banco
npm run dev                        # http://localhost:3000
```

No painel do Supabase, em **Authentication → URL Configuration**:
- Site URL: `http://localhost:3000` (em produção, o domínio real)
- Redirect URLs: `http://localhost:3000/auth/callback` e `https://<seu-dominio>/auth/callback`

Para criar o primeiro administrador, cadastre-se pelo site e promova a conta no SQL Editor:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'voce@exemplo.com');
```

### Scripts

| Script                    | O que faz                                              |
| ------------------------- | ------------------------------------------------------ |
| `npm run db:new <nome>`   | Cria uma nova migration em `supabase/migrations/`      |
| `npm run db:push`         | Aplica as migrations pendentes no projeto vinculado    |
| `npm run db:types`        | Regenera `src/types/database.ts` a partir do projeto   |
| `npm run typecheck`       | Checagem de tipos                                      |

### Alterando o banco

Toda mudança de schema passa por uma migration versionada (não altere tabelas pelo painel):

```bash
npm run db:new nome_da_mudanca   # edite o .sql gerado
npm run db:push
npm run db:types
```

### Dados de exemplo

`supabase/seed.sql` tem quartos e usuários de teste (senha fraca). O `db:push` **não** aplica o seed.
Use apenas em projeto de desenvolvimento, colando o conteúdo no SQL Editor.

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
