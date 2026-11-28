-- =============================================================================
-- Dados iniciais: tipos de quarto e quartos.
-- Aplique uma vez pelo SQL Editor do Supabase (o `db:push` não roda este arquivo).
-- Ajuste nomes, preços e números de quarto antes de aplicar.
-- =============================================================================

-- Tipos de quarto -------------------------------------------------------------
insert into public.room_types (id, name, description, capacity, base_price) values
  ('11111111-1111-1111-1111-111111111101', 'Standard', 'Quarto confortável com cama de casal, ar-condicionado e frigobar.', 2, 280.00),
  ('11111111-1111-1111-1111-111111111102', 'Vista Mar', 'Varanda com vista para o mar, cama king size e banheira.', 2, 420.00),
  ('11111111-1111-1111-1111-111111111103', 'Família', 'Suíte ampla com cama de casal e duas de solteiro.', 4, 520.00),
  ('11111111-1111-1111-1111-111111111104', 'Suíte Master', 'Nossa melhor suíte: sala de estar, hidromassagem e vista panorâmica.', 3, 790.00);

-- Quartos ---------------------------------------------------------------------
insert into public.rooms (number, room_type_id, floor) values
  ('101', '11111111-1111-1111-1111-111111111101', 1),
  ('102', '11111111-1111-1111-1111-111111111101', 1),
  ('103', '11111111-1111-1111-1111-111111111101', 1),
  ('201', '11111111-1111-1111-1111-111111111102', 2),
  ('202', '11111111-1111-1111-1111-111111111102', 2),
  ('203', '11111111-1111-1111-1111-111111111103', 2),
  ('204', '11111111-1111-1111-1111-111111111103', 2),
  ('301', '11111111-1111-1111-1111-111111111104', 3);
