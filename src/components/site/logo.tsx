import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Assinatura horizontal da marca: símbolo do sol + "SETE MARES" + "suítes".
 * Recria o logo (public/brand/logo-original.jpg) com texto real, para ficar nítido em tamanhos pequenos.
 * - tone "sun": amarelo, para fundos escuros/azuis (hero, rodapé, topo do modal)
 * - tone "navy": azul-marinho, para fundos claros (header sólido, painel, login)
 */
export function Logo({
  tone = "navy",
  size = "md",
  className,
}: {
  tone?: "sun" | "navy";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const mark = { sm: 34, md: 44, lg: 64 }[size];
  return (
    <span className={cn("inline-flex items-center gap-2.5", tone === "sun" ? "text-sun" : "text-ink", className)}>
      <Image
        src={tone === "sun" ? "/brand/mark-sun.png" : "/brand/mark-navy.png"}
        alt=""
        width={mark}
        height={Math.round(mark * (202 / 246))}
        priority
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-brand tracking-[0.5px] uppercase",
            { sm: "text-[17px]", md: "text-[21px]", lg: "text-[30px]" }[size],
          )}
        >
          Sete Mares
        </span>
        <span className={cn("-mt-0.5 font-script", { sm: "text-[19px]", md: "text-[24px]", lg: "text-[32px]" }[size])}>
          suítes
        </span>
      </span>
    </span>
  );
}
