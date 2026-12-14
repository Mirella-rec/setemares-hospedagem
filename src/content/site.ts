/**
 * Textos e dados editáveis do site público — Suítes Sete Mares (Guarujá – SP).
 * Fontes: Google Meu Negócio, fotos do Drive da pousada e o logo.
 * Itens entre [colchetes] ainda precisam ser confirmados com a cliente.
 */

/** Degradês da marca, usados enquanto uma foto não está disponível. */
const g = {
  sky: "linear-gradient(135deg,#38b7fe 0%,#0b6fa8 100%)",
  sunset: "linear-gradient(160deg,#ffde59 0%,#38b7fe 70%)",
  sea: "linear-gradient(140deg,#0b6fa8 0%,#0c3553 100%)",
  sand: "linear-gradient(150deg,#fff5db 0%,#ffde59 100%)",
};

export const site = {
  name: "Suítes Sete Mares",
  subtitle: "Temporada no Guarujá",

  address: {
    street: "Av. Santa Maria, 80 – Praia da Enseada",
    city: "Guarujá – SP",
    zip: "11440-110",
    /** Coordenadas do perfil no Google Maps */
    geo: { lat: -23.9899877, lng: -46.2444653 },
  },
  googleMapsPlaceUrl:
    "https://www.google.com/maps/place/Suites+sete+mares/@-23.9899877,-46.2444653,17z/data=!4m6!3m5!1s0x94d1ffd25b55093f:0xc5a566c4a289659!8m2!3d-23.9899877!4d-46.2444653",
  /** Mapa embedado (#localizacao): o cid é o ID do perfil no Google Meu Negócio (mesmo lugar do link acima) */
  googleMapsEmbedUrl: "https://www.google.com/maps?cid=890118899459724889&z=16&hl=pt-BR&output=embed",

  hero: {
    eyebrow: "Suítes no Guarujá · Praia da Enseada",
    titleLine1: "Temporada de praia",
    titleLine2: "do jeito que você gosta",
    subtitle:
      "Suítes aconchegantes na Praia da Enseada, a cerca de 5 minutos a pé do mar. Ar-condicionado, Wi-Fi e aquele clima de casa de praia.",
    // Fotos de public/img/acomodacoes (geradas por scripts/import-photos.py). Sem foto, usa o degradê.
    slides: [
      { src: "/img/praia/enseada-1.webp", alt: "Vista aérea da Praia da Enseada, no Guarujá", placeholder: g.sky },
      { src: "/img/acomodacoes/enseada/02.webp", alt: "Suíte de parede amarela na Casa Enseada", placeholder: g.sea },
      { src: "/img/acomodacoes/asturias/08.webp", alt: "Cama de casal da Casa Asturias", placeholder: g.sand },
    ] as { src: string | null; alt: string; placeholder: string }[],
  },

  nav: [
    { href: "#pousada", label: "A pousada" },
    { href: "#acomodacoes", label: "Acomodações" },
    { href: "#comodidades", label: "Comodidades" },
    { href: "#lazer", label: "Lazer" },
    { href: "#localizacao", label: "Localização" },
  ],

  /** Seção "A pousada" (#pousada) */
  about: {
    eyebrow: "A pousada",
    title: "Um cantinho de praia para chamar de seu",
    text: [
      "As Suítes Sete Mares ficam na Praia da Enseada, no Guarujá, a cerca de 5 minutos a pé do mar. São suítes de temporada simples, limpas e aconchegantes, para quem quer aproveitar o mar e descansar sem complicação.",
      "[Conte quem recebe os hóspedes e um pouco da história da pousada — as avaliações elogiam muito o atendimento atencioso e as dicas para conhecer a região.]",
    ],
    highlights: [
      { icon: "waves", title: "5 min da Praia da Enseada", text: "Dá para ir e voltar da praia a pé." },
      { icon: "home", title: "Suítes", text: "Opções para casais e para famílias." },
      { icon: "chat", title: "Atendimento pelo WhatsApp", text: "Fale direto com a proprietária, do pedido ao check-out." },
      { icon: "wifi", title: "Wi-Fi e ar-condicionado", text: "Conforto para os dias quentes do litoral." },
    ],
  },

  /** Seção "Estrutura" (#estrutura) */
  structure: {
    eyebrow: "Estrutura",
    title: "Tudo pensado para os dias de praia",
    items: [
      { title: "Pertinho do mar", text: "A Praia da Enseada fica a cerca de 5 minutos de caminhada.", placeholder: g.sky, photo: "/img/praia/enseada-2.webp", photoAlt: "Espreguiçadeiras na areia da Praia da Enseada" },
      { title: "Chuveiro externo", text: "Para tirar a areia antes de entrar na suíte.", placeholder: g.sunset, photo: null, photoAlt: "" },
      { title: "Varanda com jardim", text: "Bancos, plantas e sombra para relaxar no fim de tarde.", placeholder: g.sea, photo: null, photoAlt: "" },
    ],
  },

  /** Comodidades presentes nas acomodações (confirme item a item com a cliente) */
  amenities: ["Ar-condicionado", "Wi-Fi", "Frigobar", "[Micro-ondas]", "Roupa de cama e banho", "Estacionamento para motos"],

  /** Faixa "Reserve direto" */
  direct: {
    /** Seção oculta por enquanto; troque para true para exibir de novo (e o link no rodapé). */
    visible: false,
    eyebrow: "Reserve direto",
    title: "Reservando aqui, você paga menos",
    text: "Sem taxas de plataforma: o valor vai direto para a pousada, e você fala com a gente pelo WhatsApp do pedido até o check-out.",
    perks: [
      "Sem taxas de plataforma",
      "Atendimento direto pelo WhatsApp",
      "Cancelamento grátis na Tarifa Flexível",
      "8% de desconto pagando com Pix Antecipado",
    ],
  },

  /** Comodidades e lazer (#servicos), com âncoras #comodidades e #lazer */
  services: [
    {
      id: "comodidades",
      eyebrow: "Comodidades",
      title: "Conforto e perto do mar",
      text: "As suítes têm ar-condicionado, Wi-Fi e frigobar, e você conta com chuveiro externo para chegar da praia sem levar areia para dentro.",
      items: ["Ar-condicionado e Wi-Fi", "Frigobar [e micro-ondas]", "Chuveiro externo", "Estacionamento para motos"],
      placeholder: g.sand,
      photo: "/img/acomodacoes/enseada/04.webp",
      photoAlt: "Cama de casal com toalhas e luminárias pendentes na Casa Enseada",
    },
    {
      id: "lazer",
      eyebrow: "Lazer",
      title: "Praia e o melhor do Guarujá",
      text: "A Praia da Enseada fica a poucos minutos de caminhada, com quiosques, restaurantes e comércio por perto. Para os dias de descanso, a varanda com rede e o jardim da pousada.",
      items: ["Praia da Enseada a ~5 min a pé", "Varanda com rede e jardim", "Restaurantes e mercados próximos"],
      placeholder: g.sky,
      photo: "/img/praia/enseada-3.webp",
      photoAlt: "Coqueiros e guarda-sóis na Praia da Enseada",
    },
  ],

  /** Galeria (#galeria): fotos de public/img/acomodacoes */
  gallery: [
    { src: "/img/acomodacoes/asturias/02.webp", alt: "Rede e cadeira de vime na Casa Asturias", placeholder: g.sky },
    { src: "/img/acomodacoes/guaiuba/03.webp", alt: "Área externa da Casa Guaiuba", placeholder: g.sea },
    { src: "/img/acomodacoes/enseada/01.webp", alt: "Detalhe da Casa Enseada", placeholder: g.sunset },
    { src: "/img/acomodacoes/guaiuba/08.webp", alt: "Cama de casal com prancha de surf decorativa na Casa Guaiuba", placeholder: g.sand },
    { src: "/img/acomodacoes/enseada/09.webp", alt: "Placa de madeira da Casa Enseada", placeholder: g.sky },
  ] as { src: string | null; alt: string; placeholder: string }[],

  /**
   * Depoimentos: nota real do Google; textos de avaliações só com autorização da cliente.
   * A seção aparece se houver ao menos uma plataforma ou avaliação.
   */
  reviews: {
    platforms: [
      {
        name: "Google",
        score: "4,6",
        count: "137 avaliações",
        url: "https://www.google.com/maps/place/Suites+sete+mares/@-23.9899877,-46.2444653,17z/data=!4m6!3m5!1s0x94d1ffd25b55093f:0xc5a566c4a289659!8m2!3d-23.9899877!4d-46.2444653",
      },
    ] as { name: string; score: string; count?: string; url: string }[],
    /**
     * Avaliações reais do Google (5/5), copiadas com a autorização da pousada.
     */
    items: [
      {
        text: "Gostei demais de ficar hospedado aí, a menos de 100m da areia, espaço bacana, ar condicionado gelando, chuveiro muito bom, e a dona admistradora muito receptiva, consegui combinar diretamente com ela um horário flexível para mim e minha esposa aproveitarmos o final de semana no Guarujá. Certeza que voltarei mais vezes.",
        author: "Lucas Nascimento",
        rating: 5,
        source: "Google",
      },
      {
        text: "Como eu fiquei apaixonada por este lugar. Me senti tão em paz hospedada nessa pousada. Foi um único dia, mas muito especial. Nunca vou esquecer do cheirinho do quarto, super limpinho, o espaço super aconchegante. E a anfitriã, um amor de pessoa. Nota mil.",
        author: "Bianca Ozório",
        rating: 5,
        source: "Google",
      },
      {
        text: "A pousada é maravilhosa, segura, aconchegante, os quartos e utensílios são muito limpos, resumindo voltarei mais vezes, é na rua da praia indico que vocês que estão lendo venham conhecer também, a dona da pousada é uma pessoa muito tranquila, adorável.",
        author: "Junior Xavier",
        rating: 5,
        source: "Google",
      },
    ] as { text: string; author: string; date?: string; rating: number; source: string; url?: string }[],
  },

  /** Localização (#localizacao) */
  location: {
    eyebrow: "Localização",
    title: "Praia da Enseada, Guarujá",
    text: "Estamos na Av. Santa Maria, na Praia da Enseada, a cerca de 5 minutos a pé do mar, com restaurantes, mercados e farmácias por perto.",
    distances: [
      { label: "Praia da Enseada", value: "~5 min a pé" },
      { label: "Estacionamento", value: "Só para motos" },
      { label: "Check-in", value: "A partir das 14h" },
      { label: "Check-out", value: "Até as 11h" },
    ],
  },

  /** Dúvidas frequentes (#duvidas) */
  faq: [
    {
      q: "Quais são os horários de check-in e check-out?",
      a: "O check-in é a partir das 14h e o check-out até as 11h. Se precisar de outro horário, fale com a gente pelo WhatsApp.",
    },
    {
      q: "Como funciona a reserva pelo site?",
      a: "Você escolhe as datas, a acomodação e a tarifa, preenche seus dados e envia o pedido pelo WhatsApp. Seguramos as datas enquanto analisamos o pedido e combinamos o pagamento via Pix. A reserva só está confirmada depois da nossa aprovação.",
    },
    {
      q: "Qual a diferença entre a Tarifa Flexível e o Pix Antecipado?",
      a: "Na Tarifa Flexível você paga um sinal de 30% via Pix e o restante no check-in, com cancelamento grátis até 15 dias antes. No Pix Antecipado o pagamento é integral via Pix, com 8% de desconto, e não é reembolsável.",
    },
    {
      q: "Posso levar meu pet?",
      a: "Não. A pousada não aceita animais de estimação.",
    },
    {
      q: "Tem estacionamento?",
      a: "Temos estacionamento apenas para motos. Para carros, há opções na rua e estacionamentos pagos na região.",
    },
  ],

  /** Rodapé */
  footer: {
    tagline: "Suítes de temporada a cerca de 5 minutos da Praia da Enseada, no Guarujá – SP.",
    hours: ["Check-in: a partir das 14h", "Check-out: até as 11h", "Atendimento pelo WhatsApp"],
  },
} as const;
