-- =============================================================================
-- Reserva direta via WhatsApp
-- Catálogo de preços (temporadas, configurações, cupons, pacotes) e campos de
-- pedido em reservations. O preço é calculado em src/lib/pricing.ts; o banco
-- guarda as regras e garante a disponibilidade.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Acomodações (room_types): dados exibidos no site
-- -----------------------------------------------------------------------------
alter table public.room_types
  add column slug text,
  add column beds text,
  add column area_m2 smallint check (area_m2 > 0),
  add column highlight text,
  add column badge text,
  add column sort_order smallint not null default 0;

update public.room_types set
  slug = case name
    when 'Standard' then 'standard'
    when 'Vista Mar' then 'vista-mar'
    when 'Família' then 'familia'
    when 'Suíte Master' then 'suite-master'
    else lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g'))
  end,
  beds = case name
    when 'Família' then '1 casal + 2 solteiro'
    when 'Suíte Master' then '1 king'
    else '1 casal'
  end,
  area_m2 = case name
    when 'Standard' then 20 when 'Vista Mar' then 26
    when 'Família' then 34 when 'Suíte Master' then 40
  end,
  highlight = case name
    when 'Vista Mar' then 'Varanda com vista'
    when 'Suíte Master' then 'Hidromassagem'
  end,
  badge = case name when 'Vista Mar' then 'Mais pedida' end,
  sort_order = case name
    when 'Standard' then 1 when 'Vista Mar' then 2
    when 'Família' then 3 when 'Suíte Master' then 4
  end;

alter table public.room_types alter column slug set not null;
alter table public.room_types add constraint room_types_slug_key unique (slug);
alter table public.room_types add constraint room_types_slug_format
  check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

-- -----------------------------------------------------------------------------
-- Temporadas
-- -----------------------------------------------------------------------------
create table public.seasons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  starts_on date not null,
  ends_on date not null,            -- inclusivo (última noite da temporada)
  multiplier numeric(4, 2) not null default 1 check (multiplier > 0),
  min_nights smallint not null default 1 check (min_nights >= 1),
  priority smallint not null default 0, -- em sobreposição, vale a de maior prioridade
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint seasons_dates_check check (ends_on >= starts_on)
);

create trigger seasons_set_updated_at
  before update on public.seasons
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Configurações de preço (linha única)
-- -----------------------------------------------------------------------------
create table public.pricing_settings (
  id boolean primary key default true check (id),
  weekend_days smallint[] not null default '{5,6}', -- 0=dom ... 6=sáb (noite que começa no dia)
  weekend_multiplier numeric(4, 2) not null default 1.15 check (weekend_multiplier > 0),
  pix_discount numeric(4, 3) not null default 0.08 check (pix_discount >= 0 and pix_discount < 1),
  deposit_rate numeric(4, 3) not null default 0.30 check (deposit_rate > 0 and deposit_rate <= 1),
  free_cancel_days smallint not null default 15 check (free_cancel_days >= 0),
  hold_hours smallint not null default 2 check (hold_hours > 0),
  max_guests smallint not null default 4 check (max_guests > 0),
  updated_at timestamptz not null default now()
);

create trigger pricing_settings_set_updated_at
  before update on public.pricing_settings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Cupons
-- -----------------------------------------------------------------------------
create type public.coupon_kind as enum ('percent', 'cheapest_night_free');

create table public.coupons (
  code text primary key check (code = upper(code) and code ~ '^[A-Z0-9]{3,20}$'),
  kind public.coupon_kind not null,
  value numeric(4, 3) check (value is null or (value > 0 and value < 1)),
  room_type_slugs text[],          -- null = todas as acomodações
  min_nights smallint check (min_nights is null or min_nights >= 1),
  valid_from date,                 -- aplicado à data de check-in
  valid_to date,
  rule_message text,               -- mensagem quando a regra não é atendida
  description text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint coupons_percent_value check (kind <> 'percent' or value is not null)
);

create trigger coupons_set_updated_at
  before update on public.coupons
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Pacotes
-- -----------------------------------------------------------------------------
create table public.packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  badge text,
  period_label text,
  description text,
  check_in date,                   -- datas fixas (opcional)
  check_out date,
  includes text[] not null default '{}',
  coupon_code text references public.coupons (code) on update cascade on delete set null,
  active boolean not null default true,
  sort_order smallint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint packages_dates_check check (check_out is null or check_in is null or check_out > check_in)
);

create trigger packages_set_updated_at
  before update on public.packages
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Reservas: campos de pedido do site
-- -----------------------------------------------------------------------------
create type public.booking_rate as enum ('flex', 'pix');
create type public.booking_source as enum ('site', 'admin');

alter table public.reservations
  add column code text,
  add column rate public.booking_rate,
  add column coupon_code text,
  add column discount numeric(10, 2) not null default 0 check (discount >= 0),
  add column deposit numeric(10, 2) check (deposit is null or deposit >= 0),
  add column price_breakdown jsonb,
  add column expires_at timestamptz,
  add column source public.booking_source not null default 'admin',
  add column arrival_window text;

alter table public.reservations add constraint reservations_code_key unique (code);
create index reservations_pending_expires_idx on public.reservations (expires_at)
  where status = 'pending' and expires_at is not null;

-- Só reservas ativas bloqueiam o quarto (canceladas, expiradas e encerradas não)
alter table public.reservations drop constraint reservations_no_overlap;
alter table public.reservations add constraint reservations_no_overlap
  exclude using gist (room_id with =, stay with &&)
  where (status in ('pending', 'deposit_paid', 'confirmed', 'checked_in'));

-- -----------------------------------------------------------------------------
-- Expiração de pedidos sem sinal
-- -----------------------------------------------------------------------------
create or replace function public.expire_stale_reservations()
returns integer
language sql
security definer
set search_path = ''
as $$
  with expired as (
    update public.reservations
    set status = 'expired'
    where status = 'pending'
      and expires_at is not null
      and expires_at < now()
    returning 1
  )
  select count(*)::int from expired;
$$;

revoke execute on function public.expire_stale_reservations() from public, anon, authenticated;
grant execute on function public.expire_stale_reservations() to service_role;

create extension if not exists pg_cron;

select cron.schedule(
  'expire-stale-reservations',
  '*/5 * * * *',
  $$select public.expire_stale_reservations()$$
);

-- -----------------------------------------------------------------------------
-- RLS
-- -----------------------------------------------------------------------------
alter table public.seasons enable row level security;
alter table public.pricing_settings enable row level security;
alter table public.coupons enable row level security;
alter table public.packages enable row level security;

create policy "seasons: leitura pública" on public.seasons
  for select to anon, authenticated using (true);
create policy "seasons: staff insere" on public.seasons
  for insert to authenticated with check ((select public.is_staff()));
create policy "seasons: staff atualiza" on public.seasons
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "seasons: staff remove" on public.seasons
  for delete to authenticated using ((select public.is_staff()));

create policy "pricing_settings: leitura pública" on public.pricing_settings
  for select to anon, authenticated using (true);
create policy "pricing_settings: admin atualiza" on public.pricing_settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Cupons não são públicos: a validação acontece no servidor
create policy "coupons: staff lê" on public.coupons
  for select to authenticated using ((select public.is_staff()));
create policy "coupons: staff insere" on public.coupons
  for insert to authenticated with check ((select public.is_staff()));
create policy "coupons: staff atualiza" on public.coupons
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "coupons: staff remove" on public.coupons
  for delete to authenticated using ((select public.is_staff()));

create policy "packages: leitura pública dos ativos" on public.packages
  for select to anon, authenticated using (active or (select public.is_staff()));
create policy "packages: staff insere" on public.packages
  for insert to authenticated with check ((select public.is_staff()));
create policy "packages: staff atualiza" on public.packages
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "packages: staff remove" on public.packages
  for delete to authenticated using ((select public.is_staff()));

-- -----------------------------------------------------------------------------
-- Dados iniciais (regras do documento de especificação)
-- -----------------------------------------------------------------------------
insert into public.pricing_settings (id) values (true);

insert into public.seasons (name, starts_on, ends_on, multiplier, min_nights, priority) values
  ('Alta temporada 2026/27', '2026-12-15', '2027-03-05', 1.30, 3, 1),
  ('Réveillon 2026/27',      '2026-12-29', '2027-01-01', 1.30, 4, 2);

insert into public.coupons (code, kind, value, room_type_slugs, min_nights, rule_message, description) values
  ('DIRETO10', 'percent', 0.10, null, null, null,
   '10% de desconto para quem reserva direto'),
  ('LUADEMEL', 'percent', 0.15, '{suite-master}', null, 'Cupom válido só para a Suíte Master',
   '15% na Suíte Master'),
  ('FIQUE5', 'cheapest_night_free', null, null, 5, 'Cupom válido para estadias a partir de 5 noites',
   'Em estadias de 5 noites ou mais, a noite mais barata é por nossa conta');

insert into public.packages (slug, name, badge, period_label, description, check_in, check_out, includes, coupon_code, sort_order) values
  ('reveillon', '[Pacote Réveillon]', 'Últimas vagas', '29/12 a 02/01 · 4 noites',
   '[Descrição do pacote de Réveillon]', '2026-12-29', '2027-01-02',
   '{"[Ceia de Ano-Novo]","[Café da manhã estendido]","[Late checkout]"}', null, 1),
  ('lua-de-mel', '[Pacote Lua de Mel]', '15% off', 'Qualquer data · Suíte Master',
   '[Descrição do pacote Lua de Mel]', null, null,
   '{"[Decoração especial]","[Espumante na chegada]"}', 'LUADEMEL', 2),
  ('fique-mais', '[Pacote Fique Mais]', '1 noite grátis', 'Estadias de 5 noites ou mais',
   '[Descrição do pacote Fique Mais]', null, null,
   '{"[A noite mais barata é cortesia]"}', 'FIQUE5', 3);
