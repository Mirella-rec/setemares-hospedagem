import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Foto de seção. Com `src`, usa next/image (versão no tamanho certo para cada tela);
 * sem foto, mostra um degradê da marca com a legenda do que falta.
 */
export function Photo({
  src,
  alt,
  placeholder,
  className,
  sizes = "(max-width: 760px) 100vw, 50vw",
  priority,
}: {
  src: string | null;
  alt: string;
  placeholder: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <div className={cn("relative overflow-hidden bg-sand2", className)}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  return (
    <div role="img" aria-label={alt} className={cn("relative overflow-hidden", className)} style={{ backgroundImage: placeholder }}>
      <span className="absolute bottom-2 left-2 rounded bg-ink/40 px-2 py-0.5 text-[11px] text-white/90" aria-hidden>
        [Foto: {alt}]
      </span>
    </div>
  );
}
