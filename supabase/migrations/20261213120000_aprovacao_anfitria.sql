-- Aprovação da anfitriã: todo pedido do site entra como "pending" (aguardando
-- aprovação) e fica assim até a anfitriã aprovar (-> confirmed) ou recusar
-- (-> rejected). Pedidos não expiram mais sozinhos.

-- Novo status: pedido recusado pela anfitriã. Não bloqueia o quarto
-- (reservations_no_overlap só considera pending, deposit_paid, confirmed e checked_in).
alter type public.reservation_status add value if not exists 'rejected' after 'cancelled';

-- Pedidos aguardando aprovação deixam de ter prazo
update public.reservations
set expires_at = null
where status = 'pending' and expires_at is not null;

-- A expiração automática deixa de rodar (a função fica, sem uso)
select cron.unschedule(jobid) from cron.job where jobname = 'expire-stale-reservations';
