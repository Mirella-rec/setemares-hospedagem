import Link from "next/link";
import { Suspense } from "react";
import { Waves } from "lucide-react";
import { UserMenu } from "@/components/user-menu";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Waves className="size-5 text-primary" aria-hidden />
            Casa Sete Mares
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/quartos" className="text-muted-foreground hover:text-foreground">
              Quartos
            </Link>
            <Link href="/reservar" className="text-muted-foreground hover:text-foreground">
              Reservar
            </Link>
            <Suspense fallback={<div className="h-7 w-16" />}>
              <UserMenu />
            </Suspense>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        Casa Sete Mares · Hospedagem à beira-mar
      </footer>
    </>
  );
}
