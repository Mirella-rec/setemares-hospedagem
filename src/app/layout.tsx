import type { Metadata } from "next";
import { DM_Serif_Display, Geist_Mono, Nunito_Sans, Sacramento } from "next/font/google";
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

/** Títulos: serifa encorpada, próxima do "SETE MARES" do logo. */
const serif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

/** Manuscrito do "suites" do logo: só em detalhes. */
const script = Sacramento({
  variable: "--font-sacramento",
  subsets: ["latin"],
  weight: "400",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Suítes Sete Mares · Temporada no Guarujá",
    template: "%s · Suítes Sete Mares",
  },
  description:
    "Suítes e casas de temporada no Guarujá, a poucos minutos da Praia da Enseada. Reserve direto pelo site e confirme pelo WhatsApp.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${nunito.variable} ${serif.variable} ${script.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
