import Link from "next/link";
import { AvailabilitySearch } from "@/components/availability-search";
import { RoomTypeCard } from "@/components/room-type-card";
import { buttonVariants } from "@/components/ui/button";
import { getRoomTypes } from "@/lib/data/room-types";

export default async function HomePage() {
  const roomTypes = await getRoomTypes();

  return (
    <>
      <section className="bg-muted/40">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-semibold tracking-tight">
              Descanse ouvindo o mar
            </h1>
            <p className="mt-3 text-lg text-muted-foreground">
              Quartos aconchegantes a poucos passos da praia. Escolha as datas e
              reserve online.
            </p>
          </div>
          <AvailabilitySearch />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-semibold">Nossos quartos</h2>
          <Link href="/quartos" className={buttonVariants({ variant: "link" })}>
            Ver todos
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {roomTypes.map((rt) => (
            <RoomTypeCard
              key={rt.id}
              name={rt.name}
              description={rt.description}
              capacity={rt.capacity}
              basePrice={rt.base_price}
            />
          ))}
        </div>
      </section>
    </>
  );
}
