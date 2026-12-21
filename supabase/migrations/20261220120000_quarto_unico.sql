-- =============================================================================
-- Quarto único: no painel não existe mais "tipo de quarto".
-- As tabelas continuam separadas (room_types = acomodação exibida no site,
-- rooms = unidade reservável), mas passam a ser 1:1 e são salvas juntas pela
-- função save_room. A área (m²) deixa de existir.
-- =============================================================================

-- Toda acomodação precisa ter exatamente uma unidade
do $$
begin
  if exists (
    select 1 from public.rooms group by room_type_id having count(*) > 1
  ) then
    raise exception 'Há tipos de quarto com mais de uma unidade: ajuste antes de aplicar esta migration';
  end if;
end $$;

-- Acomodações sem unidade ganham uma (inativa se a acomodação estiver inativa)
insert into public.rooms (number, room_type_id, status)
select rt.name, rt.id, case when rt.active then 'available' else 'inactive' end::public.room_status
from public.room_types rt
where not exists (select 1 from public.rooms r where r.room_type_id = rt.id);

-- O "número" da unidade passa a ser o nome do quarto
update public.rooms r
set number = rt.name
from public.room_types rt
where rt.id = r.room_type_id and r.number is distinct from rt.name;

create unique index rooms_room_type_id_key on public.rooms (room_type_id);
drop index if exists public.rooms_room_type_id_idx;

alter table public.room_types drop column area_m2;

-- -----------------------------------------------------------------------------
-- save_room: cria ou atualiza acomodação + unidade numa única transação.
-- security invoker: as policies de staff de room_types e rooms continuam valendo.
-- -----------------------------------------------------------------------------
create or replace function public.save_room(p_room_id uuid, p_data jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_type_id uuid;
  v_room_id uuid := p_room_id;
  v_status public.room_status := coalesce(p_data ->> 'status', 'available')::public.room_status;
begin
  if p_room_id is null then
    insert into public.room_types (
      name, slug, description, beds, highlight, badge, sort_order, capacity, base_price, active
    ) values (
      p_data ->> 'name',
      p_data ->> 'slug',
      p_data ->> 'description',
      p_data ->> 'beds',
      p_data ->> 'highlight',
      p_data ->> 'badge',
      coalesce((p_data ->> 'sort_order')::smallint, 0),
      (p_data ->> 'capacity')::smallint,
      (p_data ->> 'base_price')::numeric,
      v_status <> 'inactive'
    )
    returning id into v_type_id;

    insert into public.rooms (number, room_type_id, status, notes)
    values (p_data ->> 'name', v_type_id, v_status, p_data ->> 'notes')
    returning id into v_room_id;
  else
    update public.rooms
    set number = p_data ->> 'name',
        status = v_status,
        notes = p_data ->> 'notes'
    where id = p_room_id
    returning room_type_id into v_type_id;

    if v_type_id is null then
      raise exception 'Quarto não encontrado' using errcode = 'P0002';
    end if;

    update public.room_types
    set name = p_data ->> 'name',
        slug = p_data ->> 'slug',
        description = p_data ->> 'description',
        beds = p_data ->> 'beds',
        highlight = p_data ->> 'highlight',
        badge = p_data ->> 'badge',
        sort_order = coalesce((p_data ->> 'sort_order')::smallint, 0),
        capacity = (p_data ->> 'capacity')::smallint,
        base_price = (p_data ->> 'base_price')::numeric,
        active = v_status <> 'inactive'
    where id = v_type_id;
  end if;

  return v_room_id;
end;
$$;

revoke execute on function public.save_room(uuid, jsonb) from public, anon;
grant execute on function public.save_room(uuid, jsonb) to authenticated;
