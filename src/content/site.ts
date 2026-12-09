/**
 * Textos e dados editáveis do site público.
 * Itens entre [colchetes] são placeholders: troque pelo conteúdo real da pousada.
 */
export const site = {
  name: "Casa Sete Mares",
  subtitle: "Pousada · [Cidade – UF]",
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

  /** Seção "Por que escolher" (#pousada) */
  about: {
    eyebrow: "A pousada",
    title: "Um refúgio pequeno, de propósito",
    text: [
      "[Conte a história da Casa Sete Mares: quem recebe, há quanto tempo, o que torna a estadia especial.]",
      "[Segundo parágrafo: o clima da casa, o ritmo dos dias, o que o hóspede encontra ao chegar.]",
    ],
    highlights: [
      { icon: "waves", title: "[Pé na areia]", text: "[A praia a X passos do portão.]" },
      { icon: "home", title: "Poucas acomodações", text: "Atendimento próximo e silêncio de verdade." },
      { icon: "coffee", title: "[Café da manhã caprichado]", text: "[Pães da casa, frutas da estação, tapioca na hora.]" },
      { icon: "leaf", title: "[Jardim tropical]", text: "[Redes à sombra e cantos para ler.]" },
    ],
  },

  /** Seção "Estrutura" (#estrutura) */
  structure: {
    eyebrow: "Estrutura",
    title: "Tudo o que você precisa, nada que atrapalhe",
    items: [
      { title: "[Café da manhã]", text: "[Servido das 8h às 10h30 na varanda.]", placeholder: "linear-gradient(150deg,#eee6d9,#c9a46a)" },
      { title: "[Piscina]", text: "[Aberta das 8h às 20h, com espreguiçadeiras.]", placeholder: "linear-gradient(150deg,#2a6f73,#1c3d30)" },
      { title: "[Varanda e jardim]", text: "[Redes, sombra e vista para o mar.]", placeholder: "linear-gradient(150deg,#6b7069,#1c3d30)" },
    ],
  },

  /** Comodidades presentes em todas as acomodações */
  amenities: ["Ar-condicionado", "Wi-Fi", "[Café da manhã]", "Enxoval de banho e cama", "[Amenities]", "[Estacionamento]"],

  /** Faixa "Reserve direto" */
  direct: {
    eyebrow: "Reserve direto",
    title: "Reservando aqui, você paga menos",
    text: "Sem taxas de plataforma: o valor vai direto para a pousada, e você ainda ganha 10% com o cupom DIRETO10.",
    perks: ["[Late checkout, conforme disponibilidade]", "[Drink de boas-vindas]", "Atendimento direto pelo WhatsApp", "Cancelamento grátis na Tarifa Flexível"],
  },

  /** Serviços (#servicos), com âncoras #gastronomia e #lazer */
  services: [
    {
      id: "gastronomia",
      eyebrow: "Gastronomia",
      title: "[Sabores da casa]",
      text: "[Descreva o café da manhã e o que mais a pousada serve: lanches, petiscos, bar.]",
      items: ["[Café da manhã incluso]", "[Pães e bolos feitos aqui]", "[Opções sem glúten sob pedido]"],
      placeholder: "linear-gradient(150deg,#c9a46a,#b86a3e)",
    },
    {
      id: "lazer",
      eyebrow: "Lazer",
      title: "[Dias para não fazer nada]",
      text: "[Descreva a piscina, a praia, passeios próximos e o que emprestamos aos hóspedes.]",
      items: ["[Piscina]", "[Cadeiras e guarda-sol para a praia]", "[Indicação de passeios de barco e trilhas]"],
      placeholder: "linear-gradient(150deg,#2a6f73,#14231c)",
    },
  ],

  /** Galeria (#galeria): troque por fotos reais em /public/img */
  gallery: [
    { src: null, alt: "[Fachada da pousada]", placeholder: "linear-gradient(135deg,#2a6f73,#1c3d30)" },
    { src: null, alt: "[Quarto Vista Mar]", placeholder: "linear-gradient(135deg,#e4dccf,#c9a46a)" },
    { src: null, alt: "[Piscina]", placeholder: "linear-gradient(135deg,#2a6f73,#c9a46a)" },
    { src: null, alt: "[Café da manhã]", placeholder: "linear-gradient(135deg,#eee6d9,#b86a3e)" },
    { src: null, alt: "[Praia ao amanhecer]", placeholder: "linear-gradient(135deg,#c9a46a,#2a6f73)" },
    { src: null, alt: "[Jardim]", placeholder: "linear-gradient(135deg,#6b7069,#1c3d30)" },
  ] as { src: string | null; alt: string; placeholder: string }[],

  /** Depoimentos: use SÓ avaliações reais, com link para a fonte. A seção some se a lista estiver vazia. */
  reviews: {
    platforms: [] as { name: string; score: string; url: string }[],
    items: [] as { text: string; author: string; source: string; url?: string }[],
  },

  /** Localização (#localizacao): endereço exato vai na confirmação */
  location: {
    eyebrow: "Localização",
    title: "[Bairro], [Cidade]",
    text: "[Descreva a região: praia em frente, centrinho, o que dá para fazer a pé.] O endereço completo vai junto com a confirmação da reserva.",
    distances: [
      { label: "[Praia]", value: "[50 m]" },
      { label: "[Centro]", value: "[2 km]" },
      { label: "[Aeroporto mais próximo]", value: "[120 km]" },
      { label: "Estacionamento", value: "[Gratuito, no local]" },
    ],
  },

  /** Dúvidas frequentes (#duvidas). As respostas sobre reserva e tarifas seguem as regras do sistema. */
  faq: [
    {
      q: "Quais são os horários de check-in e check-out?",
      a: "[Check-in a partir das 14h e check-out até as 12h.] Se precisar de outro horário, fale com a gente pelo WhatsApp.",
    },
    {
      q: "Como funciona a reserva pelo site?",
      a: "Você escolhe as datas, a acomodação e a tarifa, preenche seus dados e envia o pedido pelo WhatsApp. Seguramos as datas por 2 horas enquanto confirmamos a disponibilidade e combinamos o pagamento via Pix. A reserva só está confirmada depois da nossa resposta.",
    },
    {
      q: "Qual a diferença entre a Tarifa Flexível e o Pix Antecipado?",
      a: "Na Tarifa Flexível você paga um sinal de 30% via Pix e o restante no check-in, com cancelamento grátis até 15 dias antes. No Pix Antecipado o pagamento é integral via Pix, com 8% de desconto, e não é reembolsável.",
    },
    {
      q: "O café da manhã está incluso?",
      a: "[Sim, o café da manhã está incluso em todas as tarifas e é servido das 8h às 10h30.]",
    },
    {
      q: "Existe estadia mínima?",
      a: "Na alta temporada (15/12 a 05/03) a estadia mínima é de 3 noites, e no Réveillon, de 4 noites. Nas demais datas você pode reservar a partir de 1 noite.",
    },
    {
      q: "Vocês aceitam pets?",
      a: "[Descreva a política de pets: se aceita, quais portes, se há taxa.]",
    },
  ],

  /** Rodapé */
  footer: {
    tagline: "[Pousada à beira-mar em Cidade – UF.]",
    hours: ["[Check-in: a partir das 14h]", "[Check-out: até as 12h]", "[Café da manhã: 8h às 10h30]", "[Recepção: 8h às 22h]"],
  },
} as const;
