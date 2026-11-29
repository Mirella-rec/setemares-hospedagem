-- Remove as RPCs do fluxo antigo (hóspede com conta reservando pelo site).
-- Pedidos agora entram por POST /api/bookings (src/lib/booking-server.ts).
drop function if exists public.create_reservation(uuid, date, date, int, int, text);
drop function if exists public.available_room_types(date, date, int);
