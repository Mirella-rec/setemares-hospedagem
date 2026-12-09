"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { site } from "@/content/site";
import { waLink } from "@/lib/whatsapp";
import { useBooking } from "./booking/booking-provider";
import { WhatsAppIcon } from "./whatsapp-icon";
import { Logo } from "./logo";

/** Painel lateral com os links âncora (≤ 1080px). Fecha ao clicar num link. */
export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { reserve } = useBooking();
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="site fixed inset-0 z-50 bg-ink/45 animate-fade-in" />
        <Dialog.Popup className="site fixed inset-y-0 right-0 z-50 flex w-[min(86vw,360px)] flex-col bg-paper p-6 font-site text-ink outline-none animate-fade-in">
          <div className="flex items-center justify-between">
            <Dialog.Title>
              <Logo size="sm" />
              <span className="sr-only">Menu · {site.name}</span>
            </Dialog.Title>
            <Dialog.Close aria-label="Fechar menu" className="inline-flex size-10 items-center justify-center rounded-full hover:bg-sand">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <nav aria-label="Seções" className="mt-8">
            <ul className="space-y-1">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={onClose} className="block border-b border-line py-3 font-serif text-[22px]">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto grid gap-2">
            <button
              type="button"
              className="btn-site bg-sun text-ink hover:brightness-95"
              onClick={() => {
                onClose();
                reserve();
              }}
            >
              Reserve já!
            </button>
            <a href={waLink("geral")} target="_blank" rel="noopener noreferrer" className="btn-site border border-line text-ink">
              <WhatsAppIcon className="size-5" /> WhatsApp
            </a>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
