import { Cormorant_Garamond, Jost } from "next/font/google";
import { BookingProvider } from "@/components/site/booking/booking-provider";
import { Header } from "@/components/site/header";
import { site } from "@/content/site";
import { getCatalog } from "@/lib/catalog";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const sans = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-jost",
});

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const { ctx } = await getCatalog();

  return (
    <div className={cn("site flex flex-1 flex-col bg-paper font-site text-ink antialiased", serif.variable, sans.variable)}>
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
      </BookingProvider>
    </div>
  );
}
