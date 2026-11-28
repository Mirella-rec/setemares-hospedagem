-- =============================================================================
-- Seed de desenvolvimento (executado em `supabase db reset`)
-- NÃO usar em produção.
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

-- Usuários de teste -----------------------------------------------------------
--   admin@example.com  / senha123  (admin)
--   hospede@example.com / senha123 (guest)
do $$
declare
  v_admin uuid := '22222222-2222-2222-2222-222222222201';
  v_guest uuid := '22222222-2222-2222-2222-222222222202';
  r record;
begin
  for r in
    select * from (values
      (v_admin, 'admin@example.com', 'Administrador Sete Mares'),
      (v_guest, 'hospede@example.com', 'Hóspede de Teste')
    ) as t(id, email, full_name)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', r.id, 'authenticated', 'authenticated',
      r.email, extensions.crypt('senha123', extensions.gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}',
      jsonb_build_object('full_name', r.full_name),
      now(), now(), '', '', '', ''
    );

    insert into auth.identities (
      id, user_id, provider_id, identity_data, provider,
      last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), r.id, r.id::text,
      jsonb_build_object('sub', r.id::text, 'email', r.email, 'email_verified', true),
      'email', now(), now(), now()
    );
  end loop;

  -- O trigger on_auth_user_created já criou os profiles; promove o admin
  update public.profiles set role = 'admin' where id = v_admin;

  -- Hóspede de exemplo com uma reserva confirmada
  insert into public.guests (id, profile_id, full_name, email, phone)
  values ('33333333-3333-3333-3333-333333333301', v_guest, 'Hóspede de Teste', 'hospede@example.com', '(11) 90000-0000');

  insert into public.reservations (room_id, guest_id, check_in, check_out, adults, total_amount, status, created_by)
  select r.id, '33333333-3333-3333-3333-333333333301',
         current_date + 7, current_date + 10, 2, 420.00 * 3, 'confirmed', v_admin
  from public.rooms r where r.number = '201';
end;
$$;
