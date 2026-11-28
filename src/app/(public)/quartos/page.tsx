import type { Metadata } from "next";
import Link from "next/link";
import { RoomTypeCard } from "@/components/room-type-card";
import { buttonVariants } from "@/components/ui/button";
import { getRoomTypes } from "@/lib/data/room-types";

export const metadata: Metadata = { title: "Quartos" };

export default async function QuartosPage() {
  const roomTypes = await getRoomTypes();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-semibold">Quartos</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {roomTypes.map((rt) => (
          <RoomTypeCard
            key={rt.id}
            name={rt.name}
            description={rt.description}
            capacity={rt.capacity}
            basePrice={rt.base_price}
            footer={
              <Link href="/reservar" className={buttonVariants({ className: "w-full" })}>
                Verificar disponibilidade
              </Link>
            }
          />
        ))}
      </div>
    </div>
  );
}
