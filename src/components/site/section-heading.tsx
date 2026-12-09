import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  className,
  dark,
}: {
  eyebrow: string;
  title: string;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={className}>
      <p className={cn("eyebrow", dark ? "text-gold" : "text-sea")}>{eyebrow}</p>
      <h2 className="mt-3 font-serif text-[clamp(32px,4.2vw,41px)] font-normal leading-[1.08] tracking-[-0.2px]">{title}</h2>
    </div>
  );
}
