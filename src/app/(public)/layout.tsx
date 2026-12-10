import { BookingModal } from "@/components/site/booking/booking-modal";
import { BookingProvider } from "@/components/site/booking/booking-provider";
import { FloatingActions } from "@/components/site/floating-actions";
import { FontTester } from "@/components/site/font-tester";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { ToastProvider } from "@/components/site/toast";
import { getCatalog } from "@/lib/catalog";
import { fromPrice } from "@/lib/site-pricing";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const { ctx, accommodations } = await getCatalog();
  const minPrice = accommodations.length ? Math.min(...accommodations.map(fromPrice)) : null;

  return (
    <div className="site flex flex-1 flex-col bg-paper font-site text-ink antialiased">
      <ToastProvider>
        <BookingProvider settings={{ maxGuests: ctx.settings.maxGuests }}>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingActions fromPrice={minPrice} />
          <BookingModal />
          <FontTester />
        </BookingProvider>
      </ToastProvider>
    </div>
  );
}
