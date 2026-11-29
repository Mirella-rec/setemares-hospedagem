"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { useBooking } from "./booking/booking-provider";
import { MobileMenu } from "./mobile-menu";
import { WhatsAppIcon } from "./whatsapp-icon";

/** Header fixo: transparente sobre o hero, sólido depois de rolar além dele. */
export function Header() {
  const { reserve } = useBooking();
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const update = () => setSolid(window.scrollY > window.innerHeight - 140);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 h-[78px] animate-hdr-in transition-colors duration-300 ease-site",
        solid ? "border-b border-line bg-paper text-ink" : "bg-transparent text-white",
      )}
    >
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-6 px-5 tab:px-8">
        <Link href="/" className="leading-none" aria-label={`${site.name} — início`}>
          <span className="block font-serif text-[26px]">{site.name}</span>
          <span className={cn("eyebrow mt-1 block text-[9.5px] tracking-[3px]", solid ? "text-mut" : "text-white/80")}>
            {site.subtitle}
          </span>
        </Link>

        <nav aria-label="Seções" className="hidden desk:block">
          <ul className="flex items-center gap-5 wide:gap-7">
            {site.nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-[13px] tracking-[0.5px] opacity-90 hover:opacity-100">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={waLink("geral")}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Falar no WhatsApp"
            className={cn(
              "btn-site h-11 px-3 tab:px-4",
              solid ? "text-ink hover:bg-sand" : "text-white hover:bg-white/10",
            )}
          >
            <WhatsAppIcon className="size-5" />
            <span className="hidden wide:inline">WhatsApp</span>
          </a>
          <button type="button" className="btn-site hidden bg-terra text-white hover:bg-terra/90 tab:inline-flex" onClick={(e) => reserve(e.currentTarget)}>
            Reserve já!
          </button>
          <button
            type="button"
            className={cn("inline-flex size-11 items-center justify-center desk:hidden", solid ? "hover:bg-sand" : "hover:bg-white/10")}
            aria-label="Abrir menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="size-6" />
          </button>
        </div>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
