import { cn } from "@/lib/utils";

/**
 * Foto de seção. Enquanto não houver imagem real (src null), mostra um
 * gradiente com a legenda do placeholder para ficar claro o que falta.
 */
export function Photo({
  src,
  alt,
  placeholder,
  className,
}: {
  src: string | null;
  alt: string;
  placeholder: string;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn("relative overflow-hidden bg-cover bg-center", className)}
      style={{ backgroundImage: src ? `url(${src})` : placeholder }}
    >
      {!src && (
        <span className="absolute bottom-2 left-2 bg-ink/40 px-2 py-0.5 text-[11px] text-white/90" aria-hidden>
          {alt}
        </span>
      )}
    </div>
  );
}
