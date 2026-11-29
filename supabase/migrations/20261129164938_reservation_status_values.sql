-- Novos status para pedidos feitos pelo site.
-- Fica em arquivo separado: valores novos de enum não podem ser usados
-- na mesma transação em que são criados.
--   deposit_paid = sinal pago (Pix), aguardando confirmação final
--   expired      = pedido do site que venceu sem pagamento do sinal
alter type public.reservation_status add value if not exists 'deposit_paid' after 'pending';
alter type public.reservation_status add value if not exists 'expired';
