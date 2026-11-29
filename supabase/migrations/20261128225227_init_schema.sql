-- =============================================================================
-- Sete Mares Hospedagem — schema inicial
-- Tabelas: profiles, room_types, rooms, guests, reservations
-- =============================================================================

create extension if not exists btree_gist with schema extensions;

-- -----------------------------------------------------------------------------
-- Tipos
-- -----------------------------------------------------------------------------
create type public.user_role as enum ('admin', 'staff', 'guest');
create type public.room_status as enum ('available', 'maintenance', 'inactive');
create type public.reservation_status as enum (
  'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'
);

-- -----------------------------------------------------------------------------
-- Utilitários
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles (1:1 com auth.users)
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  role public.user_role not null default 'guest',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Funções de papel (security definer para não recursar nas policies de profiles)
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('admin', 'staff')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Cria o profile automaticamente no cadastro
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Apenas admin pode alterar o papel (role) de um usuário.
-- Chamadas sem usuário autenticado (SQL direto / service role) são permitidas.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not public.is_admin() then
    raise exception 'Somente administradores podem alterar o papel do usuário'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- -----------------------------------------------------------------------------
-- room_types
-- -----------------------------------------------------------------------------
create table public.room_types (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  capacity smallint not null check (capacity > 0),
  base_price numeric(10, 2) not null check (base_price >= 0),
  photos text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger room_types_set_updated_at
  before update on public.room_types
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- rooms
-- -----------------------------------------------------------------------------
create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  room_type_id uuid not null references public.room_types (id) on delete restrict,
  floor smallint,
  status public.room_status not null default 'available',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index rooms_room_type_id_idx on public.rooms (room_type_id);

create trigger rooms_set_updated_at
  before update on public.rooms
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- guests (hóspedes; podem ou não ter conta)
-- -----------------------------------------------------------------------------
create table public.guests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles (id) on delete set null,
  full_name text not null,
  document text,
  email text,
  phone text,
  birth_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index guests_email_idx on public.guests (lower(email));

create trigger guests_set_updated_at
  before update on public.guests
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- reservations
-- -----------------------------------------------------------------------------
create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete restrict,
  guest_id uuid not null references public.guests (id) on delete restrict,
  check_in date not null,
  check_out date not null,
  stay daterange generated always as (daterange(check_in, check_out, '[)')) stored,
  adults smallint not null default 1 check (adults >= 1),
  children smallint not null default 0 check (children >= 0),
  total_amount numeric(10, 2) not null default 0 check (total_amount >= 0),
  status public.reservation_status not null default 'pending',
  notes text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reservations_dates_check check (check_out > check_in),
  -- Impede duas reservas ativas sobrepostas no mesmo quarto
  constraint reservations_no_overlap exclude using gist (
    room_id with =,
    stay with &&
  ) where (status <> 'cancelled')
);

create index reservations_guest_id_idx on public.reservations (guest_id);
create index reservations_check_in_idx on public.reservations (check_in);

create trigger reservations_set_updated_at
  before update on public.reservations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- RLS
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.room_types enable row level security;
alter table public.rooms enable row level security;
alter table public.guests enable row level security;
alter table public.reservations enable row level security;

-- profiles
create policy "profiles: usuário lê o próprio; staff lê todos"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));

create policy "profiles: usuário edita o próprio; admin edita todos"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));

-- room_types
create policy "room_types: leitura pública dos ativos; staff lê todos"
  on public.room_types for select to anon, authenticated
  using (active or (select public.is_staff()));

create policy "room_types: staff insere"
  on public.room_types for insert to authenticated
  with check ((select public.is_staff()));

create policy "room_types: staff atualiza"
  on public.room_types for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "room_types: admin remove"
  on public.room_types for delete to authenticated
  using ((select public.is_admin()));

-- rooms
create policy "rooms: leitura pública"
  on public.rooms for select to anon, authenticated
  using (true);

create policy "rooms: staff insere"
  on public.rooms for insert to authenticated
  with check ((select public.is_staff()));

create policy "rooms: staff atualiza"
  on public.rooms for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "rooms: admin remove"
  on public.rooms for delete to authenticated
  using ((select public.is_admin()));

-- guests
create policy "guests: staff lê todos; hóspede lê o próprio"
  on public.guests for select to authenticated
  using ((select public.is_staff()) or profile_id = (select auth.uid()));

create policy "guests: staff insere; hóspede cria o próprio"
  on public.guests for insert to authenticated
  with check ((select public.is_staff()) or profile_id = (select auth.uid()));

create policy "guests: staff atualiza; hóspede atualiza o próprio"
  on public.guests for update to authenticated
  using ((select public.is_staff()) or profile_id = (select auth.uid()))
  with check ((select public.is_staff()) or profile_id = (select auth.uid()));

create policy "guests: admin remove"
  on public.guests for delete to authenticated
  using ((select public.is_admin()));

-- reservations
-- Hóspedes só leem as próprias reservas; criação pelo hóspede é feita via
-- public.create_reservation() (calcula preço e escolhe quarto no servidor).
create policy "reservations: staff lê todas; hóspede lê as próprias"
  on public.reservations for select to authenticated
  using (
    (select public.is_staff())
    or guest_id in (
      select id from public.guests where profile_id = (select auth.uid())
    )
  );

create policy "reservations: staff insere"
  on public.reservations for insert to authenticated
  with check ((select public.is_staff()));

create policy "reservations: staff atualiza"
  on public.reservations for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "reservations: admin remove"
  on public.reservations for delete to authenticated
  using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- RPC: disponibilidade (site público)
-- -----------------------------------------------------------------------------
create or replace function public.available_room_types(
  p_check_in date,
  p_check_out date,
  p_guests int default 1
)
returns table (
  id uuid,
  name text,
  description text,
  capacity smallint,
  base_price numeric,
  photos text[],
  available_rooms bigint,
  nights int,
  total_price numeric
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    rt.id,
    rt.name,
    rt.description,
    rt.capacity,
    rt.base_price,
    rt.photos,
    count(r.id) as available_rooms,
    (p_check_out - p_check_in) as nights,
    rt.base_price * (p_check_out - p_check_in) as total_price
  from public.room_types rt
  join public.rooms r
    on r.room_type_id = rt.id and r.status = 'available'
  where rt.active
    and rt.capacity >= p_guests
    and p_check_out > p_check_in
    and not exists (
      select 1 from public.reservations res
      where res.room_id = r.id
        and res.status <> 'cancelled'
        and res.stay && daterange(p_check_in, p_check_out, '[)')
    )
  group by rt.id
  order by rt.base_price;
$$;

grant execute on function public.available_room_types(date, date, int) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- RPC: reserva feita pelo hóspede autenticado
-- -----------------------------------------------------------------------------
create or replace function public.create_reservation(
  p_room_type_id uuid,
  p_check_in date,
  p_check_out date,
  p_adults int default 1,
  p_children int default 0,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_guest_id uuid;
  v_room_id uuid;
  v_price numeric;
  v_capacity smallint;
  v_reservation_id uuid;
begin
  if v_user_id is null then
    raise exception 'É necessário estar autenticado para reservar' using errcode = '42501';
  end if;

  if p_check_out <= p_check_in or p_check_in < current_date then
    raise exception 'Datas inválidas' using errcode = '22023';
  end if;

  select base_price, capacity into v_price, v_capacity
  from public.room_types where id = p_room_type_id and active;

  if v_price is null then
    raise exception 'Tipo de quarto não encontrado' using errcode = 'P0002';
  end if;

  if p_adults < 1 or p_children < 0 or (p_adults + p_children) > v_capacity then
    raise exception 'Número de hóspedes inválido para este quarto' using errcode = '22023';
  end if;

  -- Garante o registro de hóspede vinculado ao usuário
  select id into v_guest_id from public.guests where profile_id = v_user_id;
  if v_guest_id is null then
    insert into public.guests (profile_id, full_name, email, phone)
    select p.id, coalesce(p.full_name, u.email), u.email, p.phone
    from public.profiles p
    join auth.users u on u.id = p.id
    where p.id = v_user_id
    returning id into v_guest_id;
  end if;

  -- Escolhe um quarto livre do tipo
  select r.id into v_room_id
  from public.rooms r
  where r.room_type_id = p_room_type_id
    and r.status = 'available'
    and not exists (
      select 1 from public.reservations res
      where res.room_id = r.id
        and res.status <> 'cancelled'
        and res.stay && daterange(p_check_in, p_check_out, '[)')
    )
  order by r.number
  limit 1;

  if v_room_id is null then
    raise exception 'Não há quartos disponíveis para o período' using errcode = 'P0001';
  end if;

  -- A exclusion constraint protege contra corrida entre duas reservas simultâneas
  insert into public.reservations (
    room_id, guest_id, check_in, check_out, adults, children,
    total_amount, status, notes, created_by
  ) values (
    v_room_id, v_guest_id, p_check_in, p_check_out, p_adults, p_children,
    v_price * (p_check_out - p_check_in), 'pending', p_notes, v_user_id
  )
  returning id into v_reservation_id;

  return v_reservation_id;
end;
$$;

revoke execute on function public.create_reservation(uuid, date, date, int, int, text) from public, anon;
grant execute on function public.create_reservation(uuid, date, date, int, int, text) to authenticated;

-- Funções internas não devem ser chamadas diretamente via API
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.protect_profile_role() from public, anon, authenticated;
