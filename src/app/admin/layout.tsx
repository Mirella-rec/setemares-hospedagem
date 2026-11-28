import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Waves } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { requireStaff } from "@/lib/auth";
import { AdminNav, AdminNavLinks } from "./admin-nav";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s · Painel Sete Mares" },
  robots: { index: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="border-b bg-muted/30 p-4 md:w-60 md:border-r md:border-b-0">
        <Link href="/admin" className="mb-4 flex items-center gap-2 px-3 font-semibold">
          <Waves className="size-5 text-primary" aria-hidden />
          Sete Mares
        </Link>
        <Suspense fallback={<AdminNavLinks pathname={null} />}>
          <AdminNav />
        </Suspense>
        <div className="mt-4 grid gap-1 border-t pt-4">
          <Link href="/" className={buttonVariants({ variant: "ghost", size: "sm", className: "justify-start" })}>
            Ver site
          </Link>
          <form action="/auth/signout" method="post">
            <button type="submit" className={buttonVariants({ variant: "ghost", size: "sm", className: "w-full justify-start" })}>
              Sair
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-6">
        <Suspense fallback={<p className="text-muted-foreground">Carregando…</p>}>
          <StaffGate>{children}</StaffGate>
        </Suspense>
      </main>
    </div>
  );
}

/** Autorização real (o proxy só faz a checagem otimista de login). */
async function StaffGate({ children }: { children: React.ReactNode }) {
  await requireStaff();
  return children;
}
