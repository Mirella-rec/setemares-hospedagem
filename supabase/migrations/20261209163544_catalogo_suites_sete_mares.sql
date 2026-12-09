-- =============================================================================
-- Catálogo real da Suítes Sete Mares (Guarujá – SP)
-- 8 acomodações (pastas do Drive da pousada), 1 unidade cada.
-- Capacidade e diárias são ESTIMATIVAS iniciais (diária do Google ≈ R$ 256):
-- ajuste pelo painel em Quartos → Tipos de quarto.
-- Gerado por scripts/catalog-sql.py; fotos de scripts/import-photos.py (a 1ª é a capa).
-- =============================================================================

-- O catálogo de exemplo só sai se não houver reservas ligadas a ele
do $$
begin
  if exists (select 1 from public.reservations) then
    raise exception 'Há reservas no banco: o catálogo de exemplo não pode ser removido automaticamente';
  end if;
end $$;

delete from public.rooms;
delete from public.room_types;

insert into public.room_types (slug, name, description, capacity, base_price, beds, highlight, sort_order, photos) values
  ('guaiuba', 'Casa Guaiuba', 'Casa com suíte, cozinha equipada (geladeira e micro-ondas) e área externa colorida — espaço de sobra para a família.', 4, 400, '[Confirmar camas]', 'Cozinha equipada', 1, '{"/img/acomodacoes/guaiuba/01.webp","/img/acomodacoes/guaiuba/02.webp","/img/acomodacoes/guaiuba/03.webp","/img/acomodacoes/guaiuba/04.webp","/img/acomodacoes/guaiuba/05.webp","/img/acomodacoes/guaiuba/06.webp","/img/acomodacoes/guaiuba/07.webp","/img/acomodacoes/guaiuba/08.webp","/img/acomodacoes/guaiuba/09.webp","/img/acomodacoes/guaiuba/10.webp","/img/acomodacoes/guaiuba/11.webp","/img/acomodacoes/guaiuba/12.webp","/img/acomodacoes/guaiuba/13.webp","/img/acomodacoes/guaiuba/14.webp","/img/acomodacoes/guaiuba/15.webp","/img/acomodacoes/guaiuba/16.webp","/img/acomodacoes/guaiuba/17.webp","/img/acomodacoes/guaiuba/18.webp","/img/acomodacoes/guaiuba/19.webp","/img/acomodacoes/guaiuba/20.webp"}'),
  ('enseada', 'Casa Enseada', 'Casa com suíte de parede amarela, cama de casal e beliche: boa para famílias pequenas.', 4, 400, '1 casal + 1 beliche', 'Ideal para famílias', 2, '{"/img/acomodacoes/enseada/02.webp","/img/acomodacoes/enseada/01.webp","/img/acomodacoes/enseada/03.webp","/img/acomodacoes/enseada/04.webp","/img/acomodacoes/enseada/05.webp","/img/acomodacoes/enseada/06.webp","/img/acomodacoes/enseada/07.webp","/img/acomodacoes/enseada/08.webp","/img/acomodacoes/enseada/09.webp"}'),
  ('asturias', 'Casa Asturias', 'Casa para casal, com rede e cadeira de vime para relaxar depois da praia.', 2, 300, '1 cama de casal', 'Rede para descansar', 3, '{"/img/acomodacoes/asturias/03.webp","/img/acomodacoes/asturias/01.webp","/img/acomodacoes/asturias/02.webp","/img/acomodacoes/asturias/04.webp","/img/acomodacoes/asturias/05.webp","/img/acomodacoes/asturias/06.webp","/img/acomodacoes/asturias/07.webp","/img/acomodacoes/asturias/08.webp","/img/acomodacoes/asturias/09.webp"}'),
  ('suite-1', 'Suíte 1', 'Suíte de casal com TV, frigobar e decoração de praia.', 2, 250, '1 cama de casal', null, 4, '{"/img/acomodacoes/suite-1/05.webp","/img/acomodacoes/suite-1/01.webp","/img/acomodacoes/suite-1/02.webp","/img/acomodacoes/suite-1/03.webp","/img/acomodacoes/suite-1/04.webp","/img/acomodacoes/suite-1/06.webp","/img/acomodacoes/suite-1/07.webp","/img/acomodacoes/suite-1/08.webp","/img/acomodacoes/suite-1/09.webp"}'),
  ('suite-3', 'Suíte 3', 'Suíte de casal clara e aconchegante, com TV e frigobar.', 2, 250, '1 cama de casal', null, 5, '{"/img/acomodacoes/suite-3/04.webp","/img/acomodacoes/suite-3/01.webp","/img/acomodacoes/suite-3/02.webp","/img/acomodacoes/suite-3/03.webp","/img/acomodacoes/suite-3/05.webp","/img/acomodacoes/suite-3/06.webp","/img/acomodacoes/suite-3/07.webp","/img/acomodacoes/suite-3/08.webp","/img/acomodacoes/suite-3/09.webp","/img/acomodacoes/suite-3/10.webp","/img/acomodacoes/suite-3/11.webp","/img/acomodacoes/suite-3/12.webp","/img/acomodacoes/suite-3/13.webp","/img/acomodacoes/suite-3/14.webp","/img/acomodacoes/suite-3/15.webp"}'),
  ('suite-2', 'Suíte 2', 'Suíte familiar com cama de casal e beliche, TV e frigobar.', 4, 350, '1 casal + 1 beliche', null, 6, '{"/img/acomodacoes/suite-2/06.webp","/img/acomodacoes/suite-2/01.webp","/img/acomodacoes/suite-2/02.webp","/img/acomodacoes/suite-2/03.webp","/img/acomodacoes/suite-2/04.webp","/img/acomodacoes/suite-2/05.webp","/img/acomodacoes/suite-2/07.webp"}'),
  ('suite-6', 'Suíte 6', 'Suíte familiar com cama de casal e beliche, TV e frigobar.', 4, 350, '1 casal + 1 beliche', null, 7, '{"/img/acomodacoes/suite-6/03.webp","/img/acomodacoes/suite-6/01.webp","/img/acomodacoes/suite-6/02.webp","/img/acomodacoes/suite-6/04.webp","/img/acomodacoes/suite-6/05.webp","/img/acomodacoes/suite-6/06.webp","/img/acomodacoes/suite-6/07.webp","/img/acomodacoes/suite-6/08.webp","/img/acomodacoes/suite-6/09.webp","/img/acomodacoes/suite-6/10.webp"}'),
  ('suite-9', 'Suíte 9', 'Suíte familiar com beliche e bancada com pia.', 4, 350, '1 casal + 1 beliche', 'Pia de apoio', 8, '{"/img/acomodacoes/suite-9/03.webp","/img/acomodacoes/suite-9/01.webp","/img/acomodacoes/suite-9/02.webp","/img/acomodacoes/suite-9/04.webp","/img/acomodacoes/suite-9/05.webp","/img/acomodacoes/suite-9/06.webp","/img/acomodacoes/suite-9/07.webp","/img/acomodacoes/suite-9/08.webp","/img/acomodacoes/suite-9/09.webp","/img/acomodacoes/suite-9/10.webp","/img/acomodacoes/suite-9/11.webp","/img/acomodacoes/suite-9/12.webp"}');

insert into public.rooms (number, room_type_id) values
  ('Guaiuba', (select id from public.room_types where slug = 'guaiuba')),
  ('Enseada', (select id from public.room_types where slug = 'enseada')),
  ('Asturias', (select id from public.room_types where slug = 'asturias')),
  ('1', (select id from public.room_types where slug = 'suite-1')),
  ('3', (select id from public.room_types where slug = 'suite-3')),
  ('2', (select id from public.room_types where slug = 'suite-2')),
  ('6', (select id from public.room_types where slug = 'suite-6')),
  ('9', (select id from public.room_types where slug = 'suite-9'));

-- Cupom de lua de mel passa a valer para as acomodações de casal
update public.coupons
set room_type_slugs = '{asturias,suite-1,suite-3}',
    rule_message = 'Cupom válido para as acomodações de casal',
    description = '15% nas acomodações de casal'
where code = 'LUADEMEL';

update public.packages
set period_label = 'Qualquer data · acomodações de casal',
    description = '[Descreva o pacote para casais]'
where slug = 'lua-de-mel';
