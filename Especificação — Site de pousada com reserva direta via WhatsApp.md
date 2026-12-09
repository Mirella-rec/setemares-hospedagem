# Especificação — Site de pousada com reserva direta via WhatsApp

Nov 28, 2026 · @Kadu

## Visão geral

O sistema é uma landing page de pousada com um motor de reserva que roda no navegador. O hóspede escolhe datas num calendário com o preço de cada noite, escolhe quarto e tarifa, preenche os dados e recebe um pedido pronto para enviar pelo WhatsApp da pousada. A pousada confirma e cobra o sinal via Pix na conversa. Não há gateway de pagamento nem confirmação automática.

Referência analisada: [suapousadaqui.netlify.app](https://suapousadaqui.netlify.app/), um site de demonstração vendido a donos de pousada. Por isso parte dele (missão gamificada, calculadora de comissão, oferta do site) não entra na sua versão.

&#91;embedded content: fluxo de reserva · 8 passos\]

No demo, tudo até a etapa 3 acontece no navegador. Na sua versão, o único passo que precisa de servidor é gravar o pedido e bloquear as datas, para dois hóspedes não pedirem o mesmo quarto.

## Design tokens

O visual é "pousada boutique": serifada clássica nos títulos, sans geométrica leve no corpo, paleta terrosa sobre fundo areia, cantos quase retos e quase nenhuma sombra. Os valores abaixo foram lidos direto do `:root` e do CSS computado da página.

### Cores

| Token | Hex | Uso |
| --- | --- | --- |
| `--ink` | #14231C | Texto principal, botão escuro (`.btn-ink`), barra da busca |
| `--ink2` | #2B3A33 | Texto secundário escuro |
| `--mut` | #6B7069 | Texto apagado, legendas |
| `--line` | #E4DCCF | Bordas de cards e divisores |
| `--sand` | #F6F1E9 | Fundo de seções alternadas |
| `--sand2` | #EEE6D9 | Fundo de seções alternadas (tom 2) |
| `--paper` | #FBF8F3 | Fundo geral da página |
| `--green` | #1C3D30 | Faixas escuras ("Reserve direto", rodapé) |
| `--sea` | #2A6F73 | Acento frio (links, ícones) |
| `--terra` | #B86A3E | CTA principal ("Reserve já", "Selecionar" Pix) e destaques de desconto |
| `--gold` | #C9A46A | Selos, eyebrows sobre fundo escuro, estrelas |
| `--wa` | #25D366 | Tudo que é WhatsApp e o destaque da missão |
| `--err` | #A3261C | Erros de formulário |
| `--ok` | #2E7D4F | Confirmações ("Cancelamento grátis") |

### Tipografia

| Elemento | Fonte | Tamanho / peso | Detalhe |
| --- | --- | --- | --- |
| H1 do hero | Cormorant Garamond | \~65px / 400 | Segunda linha em itálico |
| H2 de seção | Cormorant Garamond | \~41px / 400 | letter-spacing -0.2px |
| Eyebrow (rótulo acima do H2) | Jost | 11.5px / 500 | Caixa alta, letter-spacing 3.45px |
| Corpo / lead | Jost | 16px / 400; lead 17.5px / 300 |  |
| Pergunta do FAQ (`summary`) | Jost | 23px / 400 |  |
| Botões | Jost | 12.5–13px / 500 | Caixa alta, letter-spacing 2px |

As duas fontes vêm do Google Fonts com `preconnect`. Fallbacks: `Georgia, serif` e `system-ui, sans-serif`. Use `font-size` com `clamp()` para o H1 e o H2 escalarem entre mobile e desktop.

### Forma, espaço e movimento

- **Botões:** altura 44px (`.btn`, padding 0 20px, raio 2px) e 58px na versão grande (`.btn-ink`, padding 0 36px, raio 0).
- **Cards** (acomodações, pacotes): fundo branco, borda 1px `--line`, raio 0, sem sombra.
- **Popovers** (calendário, hóspedes): padding 22px 26px 18px e a única sombra forte do site, `0 30px 80px rgba(20,35,28,.25)`.
- **Header:** altura fixa `--hdr: 78px`, transparente sobre o hero e sólido ao rolar.
- **Easing padrão:** `--ease: cubic-bezier(.2,.7,.2,1)`.
- **Animações** (keyframes): `hdrIn` (entrada do header), `kb` (zoom lento Ken Burns no hero), `popIn`/`fadeIn` (popovers e modal), `bvIn` (boas-vindas), `pulse`/`pulsa`/`anel` (botão do WhatsApp e destaque da missão), `sobe2` (toasts), `sh` (brilho/shimmer). Tudo é desligado em `prefers-reduced-motion: reduce`.

### Breakpoints

| Largura | O que muda |
| --- | --- |
| ≤ 1180px | Menu encurta; o botão do WhatsApp no header perde o texto e fica só o ícone |
| ≤ 1080px | Menu vira hambúrguer; a barra de busca e os grids (quartos, pacotes, galeria, serviços, rodapé) passam a ter menos colunas |
| ≤ 760px | Layout de 1 coluna; popovers e o modal viram tela cheia/bottom sheet; aparece a barra fixa inferior `.mbar` com "Reservar" + WhatsApp, que só entra depois de rolar (`.mbar.on`) |

## Estrutura da página

A página tem uma única rolagem, com âncoras no menu. Tudo empurra para a reserva: os botões "Reservar" de cada seção abrem o mesmo calendário ou modal, e cada botão "Tirar dúvidas" abre o WhatsApp com uma mensagem pronta para o contexto daquela seção. As seções de venda para donos de pousada (marcadas como **demo**) não entram na sua versão.

| # | Seção (`id`) | Conteúdo e componentes | Na sua pousada |
| --- | --- | --- | --- |
| 0 | Faixa "Modo dono de pousada" | Barra fina no topo avisando que fotos e textos são de exemplo | Remover (demo) |
| 1 | Header (`#hdr`) | Logo em 2 linhas (nome serifado + subtítulo em caixa alta), menu âncora (A pousada, Acomodações, Gastronomia, Lazer, Pacotes, Localização), ícone WhatsApp, CTA "Reserve já!" em terracota, hambúrguer ≤ 1080px | Manter |
| 2 | Hero (`#topo`) | Foto aérea em tela cheia com zoom lento e slider de 4 fotos (pontinhos `.hdots`), eyebrow com localização, H1 em 2 linhas (2ª em itálico), subtítulo terminando em "Reserve direto e pague menos" | Manter |
| 3 | Barra de busca (`.booking`) | Sobreposta à base do hero: Check-in, Check-out, Hóspedes, Cupom e botão "Reservar". Selo "Melhor tarifa garantida" e linha de resumo embaixo (noites, datas, hóspedes e o cupom em destaque) | Manter (núcleo) |
| 4 | Por que escolher (`#pousada`) | Texto institucional + grade de diferenciais com ícone (pé na areia, jardim, poucas acomodações…) e link "Conheça as acomodações →" | Manter |
| 5 | Estrutura (`#estrutura`) | Cards com foto: café da manhã, piscina etc., cada um com "Saber mais →" | Manter |
| 6 | Acomodações (`#acomodacoes`) | 3 cards: foto, selo opcional ("Mais pedida"), nome, descrição, chips (capacidade, camas, diferencial, m²), "A partir de R$ X /noite" e "Reservar". Linha de comodidades comuns embaixo (ar, Wi-Fi, café, enxoval, amenities, estacionamento) | Manter |
| 7 | Reserve direto (`#reserve-direto`) | Faixa verde escura: argumento da reserva direta, cupom de 10%, botões "Reservar agora" + "Tirar dúvidas" e lista de vantagens (late checkout, drink de boas-vindas…) | Manter |
| 8 | Serviços (`#servicos`, âncoras `#gastronomia` e `#lazer`) | Blocos de texto + fotos alternando lados (`.svc.rev`), com listas de itens | Manter |
| 9 | Pacotes (`#pacotes`) | 3 cards com selo ("Últimas vagas", "15% off", "1 noite grátis"), período, nome, lista de inclusos, código do cupom, preço e CTA que abre o calendário já com o cupom aplicado | Manter |
| 10 | Galeria (`#galeria`) | Grade de fotos clicáveis + lightbox (`#lb`) com setas e fechar | Manter |
| 11 | Depoimentos (`#depoimentos`) | Notas por plataforma (Booking, Google, Airbnb), selos, slider de avaliações (`.rslider`) | Manter, com avaliações reais |
| 12 | Localização (`#localizacao`) | Região sem endereço exato (vai na confirmação), distâncias (praia, centro, aeroporto, estacionamento), botão WhatsApp "Como chegar" | Manter; avaliar mapa |
| 13 | Dúvidas (`#duvidas`) | Acordeão `details/summary` com 6 perguntas: horários, como reservar, tarifas, café, estadia mínima, pets | Manter |
| 14 | Newsletter (`.news`) | E-mail + checkbox de consentimento LGPD, Netlify Form `newsletter` | Opcional |
| 15 | Faça a conta (`#conta`) | Calculadora de comissão com 3 sliders | Remover (demo) |
| 16 | Projeto (`#projeto`) | Oferta do site para donos de pousada + formulário `quero-um-site` | Remover (demo) |
| 17 | Rodapé | Marca, WhatsApp, 3 colunas de links (A pousada, Reservas, Horários) | Manter |
| — | Flutuantes | Botão WhatsApp fixo no canto (`.fab`), barra inferior no mobile (`.mbar`), toasts, overlay de boas-vindas (`.bv`) e HUD da missão | Manter `.fab` e `.mbar`; remover overlay e missão (demo) |

## Busca, calendário e hóspedes

O calendário é o coração da UX: o hóspede vê o preço de cada noite antes de escolher, então descobre sozinho quando fica mais barato. Nada é enviado ao servidor nesta etapa; tudo é calculado no navegador.

### Barra de busca

- Cabeçalho verde escuro: eyebrow "Reserve direto" à esquerda e "Melhor tarifa garantida" em serifada à direita.
- Grade 2×2 de campos (Check-in, Check-out, Hóspedes, Cupom). Cada campo tem ícone + rótulo em caixa alta pequeno + valor ("Selecione" quando vazio, "ter, 8 dez" quando preenchido). O padrão de hóspedes é "2 adultos".
- Botão "Reservar" largo em `--ink` com a largura total da barra.
- Linha de resumo embaixo, que muda com o estado. Vazia: "Selecione as datas para ver as tarifas e a disponibilidade". Preenchida: "3 noites · 08/12/2026 a 11/12/2026 · 2 adultos". À direita fica fixo "Reservando direto: sem taxas de plataforma · cupom DIRETO10 = 10% off".
- Clicar em "Reservar" sem datas abre o calendário, não mostra erro.

### Calendário (`#cal`, popover)

- Abre colado abaixo da barra: 2 meses lado a lado no desktop e 1 mês rolando no mobile. Setas ‹ › navegam; a seta "voltar" fica desabilitada no mês atual.
- Cabeçalho: "Quando você vem?" + ×. O subtítulo muda: "Escolha a data de check-in", depois "Escolha a data de check-out".
- Cada dia mostra o número e, embaixo, o preço mínimo da noite sem "R$" (ex.: 540). A cor do preço indica a faixa: verde-mar para a baixa, terracota para a alta.
- **Estados do dia:** passado (cinza, desabilitado); disponível com preço; esgotado (traço "—", riscado e desabilitado); hoje (ponto terracota em cima); check-in e check-out (quadrado `--ink` com número branco); intervalo entre eles (fundo `--sand2`); fora da estadia mínima (desabilitado como check-out, com dica).
- **Legenda no rodapé:** "Valores por noite, a partir de", amostra "Alta temporada", "— Esgotado". Botões "Limpar" e "Ver tarifas".
- **Comportamento:** o 1º clique define o check-in; o 2º, o check-out. Se o 2º clique for antes do check-in, ele vira o novo check-in. Ao fechar o intervalo, o popover fecha sozinho e o resumo da barra é atualizado.
- **Estadia mínima:** ao escolher um check-in na alta temporada, as datas de saída com menos de 3 noites (4 no Réveillon) ficam desabilitadas.

### Hóspedes (`#gp`, popover)

- Duas linhas com stepper − / + : "Adultos · A partir de 12 anos" (mínimo 1, padrão 2) e "Crianças · De 0 a 11 anos" (mínimo 0).
- Aviso: "Nossas acomodações recebem até 4 pessoas. Grupos maiores: fale com a gente", com link para o WhatsApp com a mensagem de orçamento de grupo.
- O total é limitado a 4. O botão + fica desabilitado no limite. Botão "Aplicar".
- No modal, os quartos com capacidade menor que o total de hóspedes não aparecem ou ficam indisponíveis.

### Cupom

- Campo livre, opcional. É validado no modal ("Aplicar"). Os pacotes abrem a busca com o cupom já preenchido.
- Os cupons do demo estão descritos em **Modelo de dados e regras de preço**.

## Modal de reserva

O modal (`#bm`) faz a reserva em 3 etapas e termina numa mensagem de WhatsApp pronta. Ele não cobra nem confirma nada: o sinal via Pix e a confirmação acontecem na conversa com a pousada.

### Moldura

- Overlay escuro + painel central largo, que vira tela cheia no mobile. Topo verde escuro com a marca ("Sua Pousada" + "Reserva online segura"), stepper "1 Acomodação · 2 Seus dados · 3 WhatsApp" e ×. O demo tem um bug e mostra "2" duas vezes; numere 1, 2, 3.
- Faixa de resumo fixa: Check-in, Check-out, Estadia ("3 noites"), Hóspedes e o link "Alterar", que volta ao calendário.
- Fecha com ×, Esc e clique no overlay. Ao abrir, trave a rolagem do `body`.

### Etapa 1 — Acomodação

Um card por quarto: foto à esquerda; à direita, nome serifado, chips (capacidade, camas, m², "Café incluso") e selo de escassez opcional ("Última disponível!"). Em cada card há duas linhas de tarifa (`.plan`):

| Tarifa | Texto de apoio | Preço | Botão |
| --- | --- | --- | --- |
| Tarifa Flexível | "✓ Cancelamento grátis até 15 dias antes" (verde) + "Sinal de 30% via Pix, restante no check-in" | Total grande + "3 noites · R$ 540/noite" | "Selecionar" em `--ink` |
| Pix Antecipado **−8%** (−8% em terracota) | "Pagamento integral via Pix · não reembolsável" | Total cheio riscado + total com desconto + valor/noite | "Selecionar" em `--terra` |

Com cupom aplicado, um texto de desconto (`offTxt`) aparece antes do preço. Quartos esgotados nas datas escolhidas ficam visíveis com o estado "Indisponível nessas datas", para o hóspede trocar as datas.

### Etapa 2 — Seus dados (form `reserva`)

| Campo | Tipo | Obrigatório | Detalhe |
| --- | --- | --- | --- |
| Nome completo | text, `autocomplete=name` | Sim |  |
| E-mail | email, `autocomplete=email` | Sim |  |
| WhatsApp | tel, `autocomplete=tel` | Sim | Máscara "(00) 00000-0000" |
| Previsão de chegada | select | Não | 14h às 16h · 16h às 18h · 18h às 20h · Após as 20h · Ainda não sei |
| Pedidos especiais (opcional) | textarea | Não | Placeholder "Aniversário, berço, pet, alergias, transfer…" |
| Aceite | checkbox | Sim | "Li e aceito a política de cancelamento da tarifa escolhida." |

- Acima dos dados ficam o cupom ("Cupom de desconto" + "Aplicar") e um resumo do total.
- Campos ocultos enviados junto: `codigo`, `acomodacao`, `tarifa`, `checkin`, `checkout`, `noites`, `hospedes`, `cupom`, `total`, `pagamento`, mais `form-name` e o honeypot `bot-field` (rótulo "Não preencha:").
- Botões: "← Voltar" e "Confirmar reserva". Ao confirmar: valida, gera o código, envia o form para o Netlify Forms (POST `application/x-www-form-urlencoded` para `/`) e só então vai para a etapa 3. Assim a pousada recebe o pedido por e-mail mesmo que o hóspede não envie o WhatsApp.

### Etapa 3 — WhatsApp

- Ícone de check num círculo verde escuro, título "Pronto! O pedido está montado", botão verde "Enviar pedido no WhatsApp" e "Fechar".
- O botão abre `https://wa.me/<número>?text=<mensagem codificada>`. O texto é montado com `encodeURIComponent` e segue este modelo:

```
Olá! Quero reservar pelo site 🌴

🔖 Pedido: SPA-9TIFJ
🛏️ Bangalô Jardim
🏷️ Tarifa Flexível
📅 08/12/2026 → 11/12/2026 (3 noites)
👥 2 adultos
💰 Total: R$ 1.620
💳 Sinal de 30% via Pix (R$ 486) + R$ 1.134 no check-in

Tem disponibilidade?
```

- **Código do pedido:** prefixo da pousada + 5 caracteres aleatórios em maiúsculas (ex.: `SPA-9TIFJ`).
- **Linha de pagamento:** na Flexível, "Sinal de 30% via Pix (R$ X) + R$ Y no check-in"; no Pix Antecipado, "Pagamento integral via Pix (R$ X)". Na versão completa, inclua também nome, chegada e pedidos especiais.
- Depois do envio, o demo grava o intervalo em `localStorage` (`spa-bookings`: `[{room:"jardim", in:"2026-12-08", out:"2026-12-11"}]`), e essas noites aparecem como esgotadas para aquele quarto. **Na sua versão isso precisa ir para um backend** (veja Melhorias).
- No demo, abaixo do botão aparece a "Visão do dono", um mock de celular com a mensagem chegando. É peça de venda e não entra no seu site.

## Modelo de dados e regras de preço

O preço de cada noite = tarifa base do quarto × multiplicador da temporada × multiplicador de fim de semana. O total da estadia é a soma das noites, com o cupom e o desconto da tarifa aplicados por cima. Os números abaixo foram lidos no calendário e no modal do demo; os multiplicadores são uma reconstrução que bate com eles.

### Preços observados (Bangalô Jardim)

| Período | Dom–qui | Sex–sáb |
| --- | --- | --- |
| Baixa (1–14/12) | R$ 540 | R$ 620 |
| Alta (a partir de 15/12) | R$ 700 | R$ 810 |

Tarifas base ("a partir de"): Bangalô Jardim R$ 540, Bangalô Família R$ 620, Suíte Master R$ 690.

### Regras

- **Fim de semana:** as noites de sexta e sábado custam \~15% a mais.
- **Temporada alta:** de 15/12 a 05/03, \~30% sobre a base, com estadia mínima de 3 noites.
- **Réveillon:** estadia mínima de 4 noites (o pacote vai de 29/12 a 02/01).
- **Pix Antecipado:** total × 0,92, arredondado para reais inteiros (R$ 1.620 → R$ 1.490).
- **Sinal da Flexível:** 30% do total (R$ 486), com o restante no check-in (R$ 1.134).
- **Capacidade:** Suíte 2, Jardim 3, Família 4. O máximo por reserva é 4.
- **Esgotado:** uma noite fica indisponível para um quarto se existir reserva com `in ≤ noite < out`. Uma data aparece esgotada no calendário quando **todos** os quartos que comportam os hóspedes estão ocupados.
- **Preço no calendário:** o menor preço daquela noite entre os quartos disponíveis.

### Cupons e pacotes

| Código | Regra | Exemplo do demo |
| --- | --- | --- |
| DIRETO10 | 10% sobre o total, qualquer quarto e data | Cupom geral da reserva direta |
| LUADEMEL | 15% só na Suíte Master, qualquer data | "A partir de R$ 587/noite" (690 × 0,85) |
| FIQUE5 | Em estadias de 5+ noites, a noite mais barata sai de graça | "Economize até R$ 690" |
| (pacote Réveillon) | Datas fixas 29/12–02/01, 4 noites, inclusos (ceia, café estendido, late checkout) | "A partir de R$ 4.270" |

Cupom inválido ou fora da regra deve mostrar uma mensagem inline ("Cupom válido só para a Suíte Master"), sem zerar o que o hóspede já escolheu.

### Estrutura sugerida (TypeScript)

```ts
type Room = {
  id: 'master' | 'jardim' | 'familia';
  name: string; description: string;
  capacity: number; beds: string; areaM2: number;
  highlight?: string;          // "Deck com redes"
  badge?: string;              // "Mais pedida"
  baseRate: number;            // R$/noite na baixa, dom–qui
  photos: string[];
};

type Season = {
  name: 'baixa' | 'alta' | 'reveillon' | string;
  from: string; to: string;    // ISO, inclusive
  multiplier: number;          // 1.0 | 1.3 ...
  minNights: number;           // 1 | 3 | 4
};

type Pricing = {
  weekendDays: number[];       // [5, 6] = sex, sáb
  weekendMultiplier: number;   // 1.15
  pixDiscount: number;         // 0.08
  depositRate: number;         // 0.30
  freeCancelDays: number;      // 15
};

type Coupon = {
  code: string;
  kind: 'percent' | 'cheapestNightFree';
  value?: number;              // 0.10
  roomIds?: Room['id'][];      // restrição
  minNights?: number;
  validFrom?: string; validTo?: string;
};

type Booking = {
  code: string;                // "SPA-9TIFJ"
  roomId: Room['id'];
  checkIn: string; checkOut: string;   // ISO; checkOut exclusivo
  adults: number; children: number;
  rate: 'flex' | 'pix';
  coupon?: string;
  total: number; deposit?: number;
  guest: { name: string; email: string; whatsapp: string; arrival?: string; notes?: string };
  status: 'pedido' | 'sinal-pago' | 'confirmada' | 'cancelada';
};
```

```ts
function nightPrice(room: Room, date: Date, seasons: Season[], p: Pricing) {
  const s = seasons.find(s => inRange(date, s.from, s.to));
  const wk = p.weekendDays.includes(date.getDay()) ? p.weekendMultiplier : 1;
  return Math.round(room.baseRate * (s?.multiplier ?? 1) * wk / 10) * 10;
}
```

O arredondamento para dezenas mantém os preços "limpos" no calendário (540, 620, 700, 810).

## Componentes secundários

Estes componentes não fazem a reserva, mas mantêm o caminho até ela sempre a um toque.

- **Header:** transparente com texto branco sobre o hero; vira sólido (`--paper`, texto `--ink`) depois de rolar além do hero. Entra com `hdrIn`. O botão "Reserve já!" abre o calendário, ou o modal se já houver datas.
- **Menu mobile:** o hambúrguer abre um painel lateral com os mesmos links âncora e fecha ao clicar num link.
- **Botão WhatsApp flutuante (`.fab`):** círculo `--wa` com ícone branco no canto inferior direito, com pulso (`pulse`/`anel`). Abre `wa.me` com a mensagem genérica "Vim pelo site e gostaria de mais informações".
- **Barra inferior mobile (`.mbar`):** só no ≤ 760px, depois de passar a barra de busca. Traz preço "a partir de" + botão "Reservar" + ícone WhatsApp. Esconda o `.fab` quando ela estiver visível para não duplicar.
- **Mensagens contextuais de WhatsApp:** cada CTA tem seu texto: geral ("mais informações"), grupo ("orçamento para um grupo"), dúvidas ("tirar algumas dúvidas antes de reservar"), localização ("como chegar"). Centralize isso numa função `waLink(kind)`.
- **Toasts:** cartão branco no canto inferior esquerdo, com barra verde à esquerda, ícone, título serifado, 1–2 linhas e ×. Entram com `sobe2`. No demo explicam a missão; no seu site sirva-se deles para "Cupom aplicado", "Datas atualizadas" e erros de rede.
- **Galeria + lightbox (`#lb`):** grade de fotos em botões; o clique abre o lightbox em tela cheia com ‹ ›, ×, setas do teclado e Esc. No mobile, ative o swipe.
- **Depoimentos:** números grandes por plataforma (9,6 Booking · 4,9 Google · 4,9 Airbnb), selos e slider horizontal com scroll-snap de cards (★★★★★, texto, nome e origem). Use só avaliações reais, com link para a fonte.
- **FAQ:** `details/summary` nativos, pergunta em 23px, separadores `--line`, ícone + que gira para ×. Não precisa de JS.
- **Newsletter:** e-mail + "Quero receber" + checkbox de consentimento obrigatório (LGPD), Netlify Form `newsletter` com honeypot.
- **Slider do hero:** 4 fotos em crossfade com zoom lento `kb`, pontinhos clicáveis (`.hdots`) e autoplay que pausa em `prefers-reduced-motion`.

## Stack técnica, formulários, SEO e acessibilidade

O demo é um único `index.html` estático na Netlify: cerca de 50 KB de CSS e 43 KB de JS, tudo inline, sem framework nem backend. Para a sua pousada recomendo a mesma arquitetura leve, mas com os dados fora do código e a disponibilidade num servidor.

### O que o demo usa

- HTML + CSS + JS puro (vanilla). O HTML dos cards de tarifa é gerado com template strings, e `money()` e `plural()` cuidam da formatação.
- Google Fonts (Cormorant Garamond + Jost) com `preconnect`, e `preload` da imagem do hero.
- Imagens em `.webp` dentro de `/img/`.
- Netlify Forms em 3 formulários (`newsletter`, `quero-um-site`, `reserva`), cada um com `form-name` oculto e honeypot `bot-field`.
- `localStorage` (`spa-bookings`) para simular a ocupação.
- `<meta name="robots" content="noindex">` e Open Graph completo (título, descrição, imagem). Não há analytics.

### Stack recomendada para o seu repositório

| Camada | Opção simples | Opção com mais controle |
| --- | --- | --- |
| Front | Astro ou Vite + vanilla/TS, estático | Next.js |
| Dados de quartos, temporadas e cupons | `data/*.json` versionado no repo | Planilha ou CMS (Sanity, Decap) |
| Disponibilidade | Function (Netlify/Vercel) + Supabase/Postgres com tabela `bookings` | Integração iCal com Booking/Airbnb (import e export) |
| Pedido | Netlify Forms + e-mail | Function que grava em `bookings` como `pedido` e notifica |
| Pagamento | Pix manual pelo WhatsApp (como o demo) | Pix dinâmico (Mercado Pago, Asaas, Efi) com webhook que confirma o sinal |
| Analytics | Plausible ou GA4 com eventos | O mesmo + pixel Meta |

Eventos a medir: `open_calendar`, `select_dates`, `open_booking`, `select_rate`, `submit_booking`, `click_whatsapp` (com `kind`), `apply_coupon`.

### SEO (ao contrário do demo, que é `noindex`)

- Remova o `noindex`. Use um `<title>` com nome + cidade + "pousada pé na areia".
- JSON-LD `LodgingBusiness` (ou `Hotel`) com endereço, geo, `priceRange`, `checkinTime`/`checkoutTime`, `amenityFeature` e `aggregateRating` só com notas reais. Adicione `FAQPage` para as dúvidas.
- Imagens com `alt` descritivo, `width`/`height` e `loading="lazy"` fora do hero. Gere `sitemap.xml` e coloque o link do Google Business Profile.

### Acessibilidade

- Popovers e modal com `role="dialog"`, `aria-modal`, foco preso dentro e devolvido ao botão de origem ao fechar; Esc fecha.
- Dias do calendário como `<button>` com `aria-label` completo ("terça, 8 de dezembro, R$ 540, disponível") e `aria-disabled` nos esgotados.
- Steppers com `aria-live` anunciando a quantidade.
- Contraste: o dourado `--gold` sobre fundo claro não passa AA em texto pequeno. Use-o só sobre o verde ou em texto grande.

## Melhorias e checklist

Copie a UX, mas não a parte "de mentira": no demo a disponibilidade vive no navegador de cada visitante, então duas pessoas podem pedir o mesmo quarto nas mesmas datas. Esse é o primeiro ponto a resolver.

### Melhorias sobre o demo

1. **Disponibilidade real:** a tabela `bookings` no servidor é a fonte da verdade e o calendário a lê por API. Um pedido segura as datas por um prazo (ex.: 2 h para pagar o sinal) e depois expira.
2. **Sincronizar com as OTAs:** exporte um iCal por quarto e importe os do Booking e do Airbnb a cada 15–30 min. Sem isso, o risco de overbooking continua.
3. **Linguagem honesta:** troque "Reserva online segura" e "Confirmar reserva" por "Solicitar reserva" enquanto a confirmação for manual. Diga "Você recebe a confirmação pelo WhatsApp em até X min".
4. **Corrigir o stepper:** "1 · 2 · 3", não "1 · 2 · 2".
5. **Mensagem do WhatsApp completa:** inclua nome, crianças, previsão de chegada e pedidos especiais.
6. **Persistência leve:** guarde datas e hóspedes escolhidos em `localStorage` (só preferências, não ocupação) e restaure ao voltar. Aceite parâmetros na URL (`?in=2026-12-08&out=2026-12-11&cupom=DIRETO10`) para links de campanha.
7. **Preço "a partir de" dinâmico:** calcule a partir dos dados, em vez de deixar escrito no HTML.
8. **Remover tudo que é demo:** faixa "Modo dono", overlay de boas-vindas, HUD da missão e pontos, toasts didáticos, "Visão do dono", calculadora `#conta`, seção `#projeto` e link do rodapé para o autor.
9. **Conteúdo próprio:** os textos, fotos e marca do demo são do autor. Reaproveite a estrutura e os padrões de UX, mas escreva os textos e use as fotos da sua pousada.

### Checklist de implementação

- [ ] Tokens (cores, fontes, breakpoints) em `:root` / tema
- [ ] Dados: `rooms.json`, `seasons.json`, `pricing.json`, `coupons.json`
- [ ] Funções puras: `nightPrice`, `quote(room, in, out, guests, coupon)` → `{n, flex, pix, deposit, discount}` + testes unitários
- [ ] Header (transparente → sólido), menu mobile, hero com slider
- [ ] Barra de busca + popover de calendário (2 meses, preço por dia, estados, estadia mínima)
- [ ] Popover de hóspedes (limite por capacidade)
- [ ] Modal etapa 1: cards de quarto com Flexível e Pix
- [ ] Modal etapa 2: formulário, máscara de WhatsApp, cupom, aceite, honeypot
- [ ] Modal etapa 3: código do pedido + `wa.me` com a mensagem
- [ ] Endpoint de disponibilidade + gravação do pedido (Function + banco)
- [ ] Seções de conteúdo: por que, estrutura, acomodações, reserve direto, serviços, pacotes, galeria, depoimentos, localização, FAQ, rodapé
- [ ] `.fab` + `.mbar` mobile + `waLink(kind)`
- [ ] SEO (JSON-LD, OG, sitemap) e eventos de analytics
- [ ] Acessibilidade (foco, Esc, aria-labels) e `prefers-reduced-motion`
- [ ] Teste no celular: fluxo completo em menos de 60 segundos

Observação: o código do demo não pôde ser lido por inteiro. Algumas regras (ordem dos cliques no calendário, bloqueio pela estadia mínima, comportamento do cupom inválido) foram reconstruídas a partir do uso e do FAQ, e não copiadas do código.
