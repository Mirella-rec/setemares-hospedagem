import Link from "next/link";
import { site } from "@/content/site";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./whatsapp-icon";

export function Footer() {
  return (
    <footer className="bg-forest px-5 pb-28 pt-16 text-white/80 tab:px-8 tab:pb-12">
      <div className="mx-auto grid max-w-[1180px] gap-10 tab:grid-cols-2 desk:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-serif text-[30px] leading-none text-white">{site.name}</p>
          <p className="eyebrow mt-2 text-[10px] text-gold">{site.subtitle}</p>
          <p className="mt-4 max-w-xs text-[15px]">{site.footer.tagline}</p>
          <a href={waLink("geral")} target="_blank" rel="noopener noreferrer" className="btn-site mt-6 border border-white/30 text-white hover:bg-white/10">
            <WhatsAppIcon className="size-5" /> WhatsApp
          </a>
        </div>
        <FooterColumn title="A pousada" links={site.nav} />
        <FooterColumn
          title="Reservas"
          links={[
            { href: "#busca", label: "Ver disponibilidade" },
            { href: "#pacotes", label: "Pacotes" },
            { href: "#reserve-direto", label: "Por que reservar direto" },
            { href: "#duvidas", label: "Dúvidas frequentes" },
          ]}
        />
        <div>
          <p className="eyebrow text-[10.5px] text-gold">Horários</p>
          <ul className="mt-4 grid gap-2 text-[15px]">
            {site.footer.hours.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-[1180px] flex-wrap justify-between gap-4 border-t border-white/15 pt-6 text-[13px] text-white/60">
        <p>
          © {site.name}
        </p>
        <Link href="/login" className="hover:text-white">
          Acesso da equipe
        </Link>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <div>
      <p className="eyebrow text-[10.5px] text-gold">{title}</p>
      <ul className="mt-4 grid gap-2 text-[15px]">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} className="hover:text-white">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
