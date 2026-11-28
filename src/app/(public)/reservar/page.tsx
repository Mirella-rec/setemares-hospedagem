import type { Metadata } from "next";
import { Suspense } from "react";
import { AvailabilitySearch } from "@/components/availability-search";
import { RoomTypeCard } from "@/components/room-type-card";
import { Button } from "@/components/ui/button";
import { formatBRL } from "@/lib/format";
import { createPublicClient } from "@/lib/supabase/public";
import { stayQuerySchema } from "@/lib/validation";
import { reserveAction } from "./actions";

export const metadata: Metadata = { title: "Reservar" };

export default function ReservarPage({ searchParams }: PageProps<"/reservar">) {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12">
      <h1 className="text-3xl font-semibold">Reservar</h1>
      <Suspense fallback={<p className="text-muted-foreground">Carregando…</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/reservar">, "searchParams">) {
  const params = await searchParams;
  const erro = typeof params.erro === "string" ? params.erro : null;
  const parsed = stayQuerySchema.safeParse(params);

  const search = (
    <AvailabilitySearch
      defaultCheckIn={typeof params.check_in === "string" ? params.check_in : undefined}
      defaultCheckOut={typeof params.check_out === "string" ? params.check_out : undefined}
      defaultGuests={parsed.success ? parsed.data.guests : 2}
    />
  );

  const alert = erro && (
    <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
      {erro}
    </p>
  );

  if (!parsed.success) {
    const hasDates = params.check_in || params.check_out;
    return (
      <>
        {alert}
        {search}
        {hasDates && (
          <p className="text-sm text-destructive">{parsed.error.issues[0].message}</p>
        )}
      </>
    );
  }

  const { check_in, check_out, guests } = parsed.data;
  const supabase = createPublicClient();
  const { data: options, error } = await supabase.rpc("available_room_types", {
    p_check_in: check_in,
    p_check_out: check_out,
    p_guests: guests,
  });

  return (
    <>
      {alert}
      {search}
      {error && <p className="text-destructive">Erro ao consultar disponibilidade.</p>}
      {options?.length === 0 && (
        <p className="text-muted-foreground">
          Nenhum quarto disponível para o período. Tente outras datas.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {options?.map((rt) => (
          <RoomTypeCard
            key={rt.id}
            name={rt.name}
            description={rt.description}
            capacity={rt.capacity}
            basePrice={rt.base_price}
            footer={
              <form action={reserveAction} className="grid w-full gap-2">
                <input type="hidden" name="room_type_id" value={rt.id} />
                <input type="hidden" name="check_in" value={check_in} />
                <input type="hidden" name="check_out" value={check_out} />
                <input type="hidden" name="adults" value={guests} />
                <p className="text-sm text-muted-foreground">
                  {rt.nights} {rt.nights === 1 ? "noite" : "noites"} ·{" "}
                  <strong className="text-foreground">{formatBRL(rt.total_price)}</strong>
                  {" "}· {rt.available_rooms} disponível(is)
                </p>
                <Button type="submit" className="w-full">
                  Reservar
                </Button>
              </form>
            }
          />
        ))}
      </div>
    </>
  );
}
