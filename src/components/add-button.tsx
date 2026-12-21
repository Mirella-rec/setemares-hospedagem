import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Botão de adição do painel ("Nova reserva", "Novo quarto"…): maior, com + no fim. */
export function AddButton({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ size: "lg" }),
        "h-11 gap-2 rounded-xl px-5 text-[0.95rem] [&_svg:not([class*='size-'])]:size-5",
        className,
      )}
    >
      {children}
      <Plus data-icon="inline-end" strokeWidth={2.5} aria-hidden />
    </Link>
  );
}
