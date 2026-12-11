-- Casa Asturias: a foto 08 passa a ser a capa (primeira do array); as demais mantêm a ordem.
update public.room_types
set photos = array_prepend(
  '/img/acomodacoes/asturias/08.webp',
  array_remove(photos, '/img/acomodacoes/asturias/08.webp')
)
where slug = 'asturias';
