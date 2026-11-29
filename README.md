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
| `npm test`                | Testes unitários (Vitest): preço, disponibilidade, WhatsApp |

### Alterando o banco

Toda mudança de schema passa por uma migration versionada (não altere tabelas pelo painel):

```bash
npm run db:new nome_da_mudanca   # edite o .sql gerado
npm run db:push
npm run db:types
```

### Dados iniciais

`supabase/seed.sql` cria os tipos de quarto e os quartos iniciais. O `db:push` **não** aplica o seed:
ajuste os valores e cole o conteúdo no SQL Editor uma única vez.

> O `next build` pré-renderiza a home e `/quartos` com dados do banco, então o Supabase precisa estar acessível durante o build.

## Deploy na Vercel

A configuração já está no repositório (`vercel.json`, `next.config.ts`, `.nvmrc`).

### 1. Criar o projeto

1. Em [vercel.com/new](https://vercel.com/new), importe o repositório do GitHub. O framework (Next.js) é detectado sozinho.
2. Em **Environment Variables**, adicione para *Production* e *Preview*:

   | Variável                               | Valor                                    |
   | -------------------------------------- | ---------------------------------------- |
   | `NEXT_PUBLIC_SUPABASE_URL`             | `https://<project-ref>.supabase.co`      |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key do Supabase              |
   | `SUPABASE_SECRET_KEY`                  | Secret key do Supabase (**só servidor**) |
   | `NEXT_PUBLIC_WHATSAPP_NUMBER`          | WhatsApp da pousada, só dígitos (`5513996140472`) |
   | `BOOKING_CODE_PREFIX`                  | Prefixo do código do pedido (`CSM`)      |
   | `NEXT_PUBLIC_SITE_URL` *(opcional)*    | Domínio final, quando houver um próprio  |

   As variáveis precisam existir **antes do primeiro build**: o build pré-renderiza a home e `/quartos` com dados do banco.
3. Clique em **Deploy**. A branch `main` vira produção; outras branches e PRs geram *preview deployments*.

### 2. Liberar o domínio no Supabase Auth

Em **Authentication → URL Configuration** no Supabase:

- **Site URL**: o domínio de produção (ex.: `https://setemares-hospedagem.vercel.app`)
- **Redirect URLs**: adicione
  - `https://<dominio-de-producao>/auth/callback`
  - `https://*-<seu-time>.vercel.app/auth/callback` (previews)
  - `http://localhost:3000/auth/callback` (desenvolvimento)

Sem isso, o link de confirmação de cadastro volta para o lugar errado.

### 3. Migrations do banco

A Vercel não altera o banco. Mudanças de schema são aplicadas pelo workflow
`.github/workflows/supabase-migrations.yml`, que roda `supabase db push` quando um arquivo novo em
`supabase/migrations/` chega na `main` (ou manualmente, em *Actions → Supabase migrations → Run workflow*).

Configure em **GitHub → Settings → Secrets and variables → Actions**:

| Secret                  | Onde encontrar                                         |
| ----------------------- | ------------------------------------------------------ |
| `SUPABASE_ACCESS_TOKEN` | https://supabase.com/dashboard/account/tokens          |
| `SUPABASE_PROJECT_REF`  | ID do projeto (`jafvgdopamrldxxkkntj`)                 |
| `SUPABASE_DB_PASSWORD`  | Senha do banco (Project Settings → Database)           |

Ordem segura para mudanças de schema: faça a migration ser compatível com o código atual
(ex.: adicionar coluna opcional), faça o merge, e só depois publique o código que depende dela.

### Região

As funções rodam em `pdx1` (Oregon), ao lado do banco Supabase (`us-west-2`), para reduzir a latência
entre servidor e banco. Se o projeto Supabase for migrado para São Paulo (`sa-east-1`), troque a região
em `vercel.json` para `gru1`.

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
