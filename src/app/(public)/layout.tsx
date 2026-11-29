import { BookingModal } from "@/components/site/booking/booking-modal";
import { BookingProvider } from "@/components/site/booking/booking-provider";
import { ToastProvider } from "@/components/site/toast";
import { Header } from "@/components/site/header";
import { site } from "@/content/site";
import { getCatalog } from "@/lib/catalog";
import { waLink } from "@/lib/whatsapp";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const { ctx } = await getCatalog();

  return (
    <div className="site flex flex-1 flex-col bg-paper font-site text-ink antialiased">
      <ToastProvider>
      <BookingProvider settings={{ maxGuests: ctx.settings.maxGuests }}>
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="bg-forest px-5 py-10 text-center text-sm text-white/80">
          <p className="font-serif text-2xl text-white">{site.name}</p>
          <p className="mt-2">
            <a href={waLink("geral")} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              Fale com a gente pelo WhatsApp
            </a>
          </p>
        </footer>
        <BookingModal />
      </BookingProvider>
      </ToastProvider>
    </div>
  );
}
