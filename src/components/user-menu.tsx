import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser, isStaffRole } from "@/lib/auth";

/** Lê a sessão: renderize dentro de <Suspense>. */
export async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Link href="/login" className={buttonVariants({ variant: "outline", size: "sm" })}>
        Entrar
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {isStaffRole(user.role) ? (
        <Link href="/admin" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          Painel
        </Link>
      ) : (
        <Link href="/minhas-reservas" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          Minhas reservas
        </Link>
      )}
      <form action="/auth/signout" method="post">
        <button type="submit" className={buttonVariants({ variant: "outline", size: "sm" })}>
          Sair
        </button>
      </form>
    </div>
  );
}
