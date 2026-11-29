/**
 * Textos e dados editáveis do site público.
 * Itens entre [colchetes] são placeholders: troque pelo conteúdo real da pousada.
 */
export const site = {
  name: "Casa Sete Mares",
  subtitle: "Pousada · [Cidade – UF]",
  location: "[Cidade] · [Litoral de São Paulo]",
  hero: {
    eyebrow: "[Cidade] · [Litoral de São Paulo]",
    titleLine1: "Dias lentos,",
    titleLine2: "o mar logo ali",
    subtitle:
      "[Uma frase sobre a pousada: poucas acomodações, café da manhã caprichado e a praia a poucos passos.] Reserve direto e pague menos.",
    // Troque por fotos reais em /public/img (webp, ~1920px). Enquanto isso, gradientes.
    slides: [
      { src: null, alt: "[Vista aérea da pousada]", placeholder: "linear-gradient(135deg,#2a6f73 0%,#1c3d30 55%,#14231c 100%)" },
      { src: null, alt: "[Piscina ao entardecer]", placeholder: "linear-gradient(160deg,#c9a46a 0%,#b86a3e 45%,#1c3d30 100%)" },
      { src: null, alt: "[Café da manhã na varanda]", placeholder: "linear-gradient(140deg,#eee6d9 0%,#6b7069 50%,#14231c 100%)" },
      { src: null, alt: "[Praia em frente à pousada]", placeholder: "linear-gradient(180deg,#2a6f73 0%,#e4dccf 60%,#c9a46a 100%)" },
    ] as { src: string | null; alt: string; placeholder: string }[],
  },
  nav: [
    { href: "#pousada", label: "A pousada" },
    { href: "#acomodacoes", label: "Acomodações" },
    { href: "#gastronomia", label: "Gastronomia" },
    { href: "#lazer", label: "Lazer" },
    { href: "#pacotes", label: "Pacotes" },
    { href: "#localizacao", label: "Localização" },
  ],
  booking: {
    directCoupon: "DIRETO10",
    directCouponLabel: "cupom DIRETO10 = 10% off",
  },
} as const;
