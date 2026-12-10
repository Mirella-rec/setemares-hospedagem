import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, Geist_Mono, Manrope, Nunito_Sans, Sacramento } from "next/font/google";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

// Identidade Suítes Sete Mares. As variáveis ficam no <html> para valerem
// também nos popovers/diálogos renderizados em portal.

/** Texto do site e do painel. */
const nunito = Nunito_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
});

/** Serifa do "SETE MARES" do logo (componente Logo). */
const serif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: "400",
});

/** Manuscrito do "suites" do logo: só em detalhes. */
const script = Sacramento({
  variable: "--font-sacramento",
  subsets: ["latin"],
  weight: "400",
});

/** Títulos do site (exceto o da hero, em Helvetica). */
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], weight: ["600", "700", "800"] });

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "Suítes e casas de temporada no Guarujá, a cerca de 5 minutos a pé da Praia da Enseada. Wi-Fi, ar-condicionado e atendimento direto pelo WhatsApp. Reserve direto pelo site e confirme pelo WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Suítes Sete Mares · Pousada no Guarujá, perto da Praia da Enseada",
    template: "%s · Suítes Sete Mares",
  },
  description,
  applicationName: "Suítes Sete Mares",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Suítes Sete Mares",
    title: "Suítes Sete Mares · Temporada no Guarujá",
    description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Suítes Sete Mares · Temporada no Guarujá",
    description,
  },
  // Google Search Console: defina NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION com o código da meta tag
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#38b7fe",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${nunito.variable} ${serif.variable} ${script.variable} ${manrope.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
