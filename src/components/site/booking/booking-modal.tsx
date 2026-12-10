"use client";

import { Dialog } from "@base-ui/react/dialog";
import Image from "next/image";
import { ArrowLeft, Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { ARRIVAL_WINDOWS } from "@/lib/booking-schemas";
import type { BookingResponse, QuoteOption, QuoteResponse } from "@/lib/booking-server";
import { brDate, guestsLabel, plural, shortDate } from "@/lib/calendar";
import { formatReais } from "@/lib/format";
import { nightsBetween } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useToast } from "../toast";
import { WhatsAppIcon } from "../whatsapp-icon";
import { useBooking } from "./booking-provider";
import { clearAvailabilityCache } from "./use-availability";
import { useQuote } from "./use-quote";
import { Logo } from "../logo";

type Rate = "flex" | "pix";
type Step = 1 | 2 | 3;

const STEPS = ["Acomodação", "Seus dados", "WhatsApp"] as const;

export function BookingModal() {
  const { state, close } = useBooking();
  const isOpen = state.open === "modal" && Boolean(state.checkIn && state.checkOut);

  return (
    <Dialog.Root open={isOpen} onOpenChange={(o) => !o && close()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="site fixed inset-0 z-50 bg-ink/55 animate-fade-in" />
        <Dialog.Popup
          finalFocus={state.origin ? { current: state.origin } : true}
          className="site fixed inset-0 z-50 flex flex-col overflow-hidden bg-paper font-site text-ink outline-none animate-pop-in tab:inset-x-6 tab:inset-y-6 tab:mx-auto tab:max-w-[980px] tab:rounded-2xl tab:shadow-pop"
        >
          {isOpen && <ModalContent />}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function ModalContent() {
  const { state, open, setCoupon } = useBooking();
  const { notify } = useToast();
  const [step, setStep] = useState<Step>(1);
  const [selection, setSelection] = useState<{ slug: string; rate: Rate } | null>(null);
  const [result, setResult] = useState<BookingResponse | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const checkIn = state.checkIn!;
  const checkOut = state.checkOut!;
  const { data, loading, error, refresh } = useQuote({
    checkIn,
    checkOut,
    adults: state.adults,
    children: state.children,
    coupon: state.coupon,
  });

  // Avisa o resultado do cupom uma vez por código aplicado
  const lastCoupon = useRef<string | null>(null);
  useEffect(() => {
    const c = data?.coupon;
    if (!c || lastCoupon.current === `${c.code}:${c.applied}`) return;
    lastCoupon.current = `${c.code}:${c.applied}`;
    if (c.applied) notify({ title: "Cupom aplicado", body: c.message });
  }, [data?.coupon, notify]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const option = data?.options.find((o) => o.slug === selection?.slug) ?? null;
  const nights = nightsBetween(checkIn, checkOut);

  return (
    <>
      {/* Topo: marca, etapas e fechar */}
      <div className="flex items-center justify-between gap-4 bg-navy px-5 py-4 text-white tab:px-7">
        <div className="min-w-0">
          <Dialog.Title className="sr-only">{site.name} · solicitação de reserva</Dialog.Title>
          <Logo tone="sun" size="sm" />
          <p className="eyebrow mt-1.5 text-[10px] text-white/70">Solicitação de reserva</p>
        </div>
        <ol className="hidden items-center gap-5 text-[12px] uppercase tracking-[1.5px] tab:flex" aria-label="Etapas">
          {STEPS.map((label, i) => {
            const n = (i + 1) as Step;
            return (
              <li key={label} aria-current={step === n ? "step" : undefined} className={cn("flex items-center gap-2", step >= n ? "text-white" : "text-white/45")}>
                <span className={cn("inline-flex size-6 items-center justify-center rounded-full border text-[11px]", step > n ? "border-sun bg-sun text-ink" : step === n ? "border-white" : "border-white/40")}>
                  {step > n ? <Check className="size-3.5" /> : n}
                </span>
                {label}
              </li>
            );
          })}
        </ol>
        <Dialog.Close aria-label="Fechar" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-white/10">
          <X className="size-5" />
        </Dialog.Close>
      </div>
      <p className="bg-navy px-5 pb-3 text-[12px] uppercase tracking-[1.5px] text-white/70 tab:hidden">
        Etapa {step} de 3 · {STEPS[step - 1]}
      </p>

      {/* Resumo fixo */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 border-b border-line bg-white px-5 py-3 text-sm tab:flex tab:items-center tab:px-7">
        <Summary label="Check-in" value={shortDate(checkIn)} />
        <Summary label="Check-out" value={shortDate(checkOut)} />
        <Summary label="Estadia" value={plural(nights, "noite", "noites")} />
        <Summary label="Hóspedes" value={guestsLabel(state.adults, state.children)} />
        {step < 3 && (
          <button type="button" className="col-span-2 justify-self-start text-[13px] font-medium text-sea underline underline-offset-4 tab:ml-auto" onClick={() => open("calendar", state.origin, { resume: true })}>
            Alterar
          </button>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-6 tab:px-7">
        {step === 1 && (
          <StepRooms
            data={data}
            loading={loading}
            error={error}
            onRetry={refresh}
            onSelect={(slug, rate) => {
              setSelection({ slug, rate });
              setStep(2);
            }}
          />
        )}
        {step === 2 && option && selection && data && (
          <StepDetails
            option={option}
            rate={selection.rate}
            quote={data}
            couponValue={state.coupon}
            onCoupon={setCoupon}
            onBack={() => setStep(1)}
            onSoldOut={() => {
              notify({ tone: "error", title: "Datas indisponíveis", body: "Essas datas acabaram de ser reservadas. Escolha outra opção." });
              clearAvailabilityCache();
              refresh();
              setStep(1);
            }}
            onDone={(r) => {
              clearAvailabilityCache();
              setResult(r);
              setStep(3);
            }}
          />
        )}
        {step === 3 && result && <StepDone result={result} />}
      </div>
    </>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="tab:pr-6">
      <span className="block text-[10.5px] font-medium uppercase tracking-[2px] text-mut">{label}</span>
      <span className="block">{value}</span>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Etapa 1 — Acomodação e tarifa
// -----------------------------------------------------------------------------

function StepRooms({
  data,
  loading,
  error,
  onRetry,
  onSelect,
}: {
  data: QuoteResponse | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelect: (slug: string, rate: Rate) => void;
}) {
  if (error) {
    return (
      <div className="py-10 text-center">
        <p className="text-err">{error}</p>
        <button type="button" className="btn-site mt-4 border border-line" onClick={onRetry}>
          Tentar de novo
        </button>
      </div>
    );
  }
  if (!data || loading) {
    return (
      <div className="grid gap-4" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-52 animate-pulse rounded-2xl border border-line bg-white" />
        ))}
        <span className="sr-only">Carregando tarifas…</span>
      </div>
    );
  }

  const sorted = [...data.options].sort((a, b) => Number(b.available) - Number(a.available));
  return (
    <div className="grid gap-4">
      <h2 className="font-serif text-[28px] leading-tight">Escolha a acomodação e a tarifa</h2>
      {data.coupon && !data.coupon.applied && (
        <p className="text-sm text-err">{data.coupon.message}</p>
      )}
      {sorted.map((o) => (
        <RoomCard key={o.slug} option={o} settings={data.settings} onSelect={onSelect} />
      ))}
    </div>
  );
}

function RoomCard({
  option: o,
  settings,
  onSelect,
}: {
  option: QuoteOption;
  settings: QuoteResponse["settings"];
  onSelect: (slug: string, rate: Rate) => void;
}) {
  const q = o.quote;
  const chips = [
    `até ${o.capacity} ${o.capacity === 1 ? "pessoa" : "pessoas"}`,
    o.beds,
    o.areaM2 ? `${o.areaM2} m²` : null,
    o.highlight,
  ].filter(Boolean) as string[];
  const pct = Math.round(settings.pixDiscount * 100);
  const couponNote = o.coupon?.applied ? o.coupon.message : null;

  return (
    <article className={cn("grid overflow-hidden rounded-2xl border border-line bg-white shadow-card tab:grid-cols-[240px_1fr]", !o.available && "opacity-60")}>
      <div
        className="relative min-h-48"
        style={o.photo ? undefined : { backgroundImage: "linear-gradient(135deg,#38b7fe,#0b6fa8)" }}
      >
        {o.photo && <Image src={o.photo} alt={`Foto: ${o.name}`} fill sizes="(max-width: 760px) 100vw, 240px" className="object-cover" />}
        {/* Escassez só é real quando há várias unidades e resta uma */}
        {o.available && o.units > 1 && o.unitsLeft === 1 && (
          <span className="absolute left-3 top-3 rounded-full bg-coral px-2.5 py-1 text-[11px] font-bold uppercase tracking-[1.5px] text-white">
            Última disponível!
          </span>
        )}
        {o.badge && !(o.available && o.units > 1 && o.unitsLeft === 1) && (
          <span className="absolute left-3 top-3 rounded-full bg-sun px-2.5 py-1 text-[11px] font-bold uppercase tracking-[1.5px] text-ink">{o.badge}</span>
        )}
      </div>

      <div className="p-5">
        <h3 className="font-serif text-[26px] leading-tight">{o.name}</h3>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <li key={c} className="border border-line px-2 py-0.5 text-[12px] text-ink2">
              {c}
            </li>
          ))}
        </ul>

        {!o.available ? (
          <p className="mt-4 border-t border-line pt-4 text-sm font-medium text-err">{o.reason}</p>
        ) : (
          <div className="mt-4 divide-y divide-line border-t border-line">
            <Plan
              title="Tarifa Flexível"
              lines={[
                <span key="c" className="text-ok">✓ Cancelamento grátis até {settings.freeCancelDays} dias antes</span>,
                `Sinal de ${Math.round(settings.depositRate * 100)}% via Pix, restante no check-in`,
              ]}
              note={couponNote}
              total={q.flex}
              perNight={`${plural(q.nights, "noite", "noites")} · ${formatReais(Math.round(q.flex / q.nights))}/noite`}
              onSelect={() => onSelect(o.slug, "flex")}
              tone="ink"
              label={`Selecionar ${o.name}, tarifa flexível, ${formatReais(q.flex)}`}
            />
            <Plan
              title={
                <>
                  Pix Antecipado <span className="text-coral">−{pct}%</span>
                </>
              }
              lines={["Pagamento integral via Pix · não reembolsável"]}
              note={couponNote}
              strike={q.flex}
              total={q.pix}
              perNight={`${plural(q.nights, "noite", "noites")} · ${formatReais(Math.round(q.pix / q.nights))}/noite`}
              onSelect={() => onSelect(o.slug, "pix")}
              tone="sun"
              label={`Selecionar ${o.name}, Pix antecipado, ${formatReais(q.pix)}`}
            />
          </div>
        )}
      </div>
    </article>
  );
}

function Plan({
  title,
  lines,
  note,
  strike,
  total,
  perNight,
  onSelect,
  tone,
  label,
}: {
  title: React.ReactNode;
  lines: React.ReactNode[];
  note: string | null;
  strike?: number;
  total: number;
  perNight: string;
  onSelect: () => void;
  tone: "ink" | "sun";
  label: string;
}) {
  return (
    <div className="grid gap-3 py-4 tab:grid-cols-[1fr_auto_auto] tab:items-center tab:gap-6">
      <div className="text-sm">
        <p className="text-[15px] font-medium">{title}</p>
        {lines.map((l, i) => (
          <p key={i} className="mt-0.5 text-mut">
            {l}
          </p>
        ))}
      </div>
      <div className="tab:text-right">
        {note && <p className="text-[12px] font-bold text-sea">{note}</p>}
        {strike !== undefined && <p className="text-sm text-mut line-through">{formatReais(strike)}</p>}
        <p className="font-serif text-[30px] leading-none">{formatReais(total)}</p>
        <p className="mt-1 text-[12px] text-mut">{perNight}</p>
      </div>
      <button
        type="button"
        aria-label={label}
        onClick={onSelect}
        className={cn("btn-site", tone === "ink" ? "bg-ink text-white hover:bg-ink2" : "bg-sun text-ink hover:brightness-95")}
      >
        Selecionar
      </button>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Etapa 2 — Seus dados
// -----------------------------------------------------------------------------

function maskPhone(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

const inputClass =
  "h-12 w-full rounded-lg border border-line bg-white px-3 text-[15px] outline-none transition-colors focus:border-ink aria-invalid:border-err";

function StepDetails({
  option,
  rate,
  quote,
  couponValue,
  onCoupon,
  onBack,
  onSoldOut,
  onDone,
}: {
  option: QuoteOption;
  rate: Rate;
  quote: QuoteResponse;
  couponValue: string;
  onCoupon: (c: string) => void;
  onBack: () => void;
  onSoldOut: () => void;
  onDone: (r: BookingResponse) => void;
}) {
  const { state } = useBooking();
  const { notify } = useToast();
  const [phone, setPhone] = useState("");
  const [couponDraft, setCouponDraft] = useState(couponValue);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const q = option.quote;
  const total = rate === "pix" ? q.pix : q.flex;
  const settings = quote.settings;
  const policy =
    rate === "pix"
      ? "Pix Antecipado: pagamento integral via Pix, não reembolsável."
      : `Tarifa Flexível: cancelamento grátis até ${settings.freeCancelDays} dias antes do check-in. Sinal de ${Math.round(settings.depositRate * 100)}% via Pix; restante no check-in.`;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSubmitting(true);
    setErrors({});
    setFormError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          checkIn: state.checkIn,
          checkOut: state.checkOut,
          adults: state.adults,
          children: state.children,
          roomType: option.slug,
          rate,
          coupon: couponValue || undefined,
          name: form.get("name"),
          email: form.get("email"),
          whatsapp: phone,
          arrival: form.get("arrival") || undefined,
          notes: form.get("notes") || undefined,
          acceptPolicy: form.get("accept") === "on",
          website: form.get("website") || undefined,
        }),
      });
      const body = await res.json();
      if (res.ok) return onDone(body);
      if (body.code === "sold_out") return onSoldOut();
      if (body.fieldErrors) setErrors(body.fieldErrors);
      setFormError(body.error ?? "Não foi possível enviar o pedido.");
    } catch {
      notify({ tone: "error", title: "Sem conexão", body: "Verifique sua internet e tente de novo." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 tab:grid-cols-[1fr_320px] tab:items-start">
      <div className="grid gap-4">
        <h2 className="font-serif text-[28px] leading-tight">Seus dados</h2>
        <Field label="Nome completo" name="name" error={errors.name}>
          <input id="name" name="name" autoComplete="name" required maxLength={120} className={inputClass} aria-invalid={!!errors.name} />
        </Field>
        <div className="grid gap-4 tab:grid-cols-2">
          <Field label="E-mail" name="email" error={errors.email}>
            <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} aria-invalid={!!errors.email} />
          </Field>
          <Field label="WhatsApp" name="whatsapp" error={errors.whatsapp}>
            <input
              id="whatsapp"
              name="whatsapp"
              type="tel"
              autoComplete="tel"
              inputMode="numeric"
              placeholder="(00) 00000-0000"
              required
              value={phone}
              onChange={(e) => setPhone(maskPhone(e.target.value))}
              className={inputClass}
              aria-invalid={!!errors.whatsapp}
            />
          </Field>
        </div>
        <Field label="Previsão de chegada" name="arrival" optional>
          <select id="arrival" name="arrival" defaultValue="" className={inputClass}>
            <option value="">Selecione</option>
            {ARRIVAL_WINDOWS.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Pedidos especiais" name="notes" optional error={errors.notes}>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            maxLength={500}
            placeholder="Aniversário, berço, alergias, horário de chegada…"
            className={cn(inputClass, "h-auto py-2.5")}
          />
        </Field>

        {/* Honeypot: invisível para pessoas */}
        <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="website">Não preencha:</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="accept" required className="mt-0.5 size-4 accent-ink" aria-invalid={!!errors.acceptPolicy} />
          <span>
            Li e aceito a política de cancelamento da tarifa escolhida.
            <span className="mt-0.5 block text-mut">{policy}</span>
            {errors.acceptPolicy && <span className="mt-1 block text-err">{errors.acceptPolicy}</span>}
          </span>
        </label>

        {formError && (
          <p role="alert" className="border-l-4 border-err bg-err/5 px-3 py-2 text-sm text-err">
            {formError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 tab:flex-row tab:justify-between">
          <button type="button" className="btn-site border border-line text-ink hover:bg-sand" onClick={onBack}>
            <ArrowLeft className="size-4" /> Voltar
          </button>
          <button type="submit" disabled={submitting} className="btn-site btn-ink">
            {submitting ? "Enviando…" : "Solicitar reserva"}
          </button>
        </div>
      </div>

      <aside className="grid gap-4 rounded-2xl border border-line bg-white p-5 tab:sticky tab:top-0">
        <div>
          <p className="eyebrow text-mut">Sua escolha</p>
          <p className="mt-1 font-serif text-2xl leading-tight">{option.name}</p>
          <p className="text-sm text-mut">{rate === "pix" ? "Pix Antecipado" : "Tarifa Flexível"}</p>
        </div>

        <div className="border-t border-line pt-4">
          <label htmlFor="coupon" className="text-[10.5px] font-medium uppercase tracking-[2px] text-mut">
            Cupom de desconto
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="coupon"
              value={couponDraft}
              onChange={(e) => setCouponDraft(e.target.value.toUpperCase())}
              maxLength={20}
              autoComplete="off"
              className={cn(inputClass, "h-11 uppercase")}
            />
            <button type="button" className="btn-site border border-ink text-ink hover:bg-sand" onClick={() => onCoupon(couponDraft)}>
              Aplicar
            </button>
          </div>
          {option.coupon && (
            <p className={cn("mt-1.5 text-[13px]", option.coupon.applied ? "text-ok" : "text-err")}>{option.coupon.message}</p>
          )}
        </div>

        <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 border-t border-line pt-4 text-sm">
          <dt className="text-mut">{plural(q.nights, "noite", "noites")}</dt>
          <dd className="text-right">{formatReais(q.subtotal)}</dd>
          {q.discount > 0 && (
            <>
              <dt className="text-mut">Cupom</dt>
              <dd className="text-right text-ok">−{formatReais(q.discount)}</dd>
            </>
          )}
          {rate === "pix" && (
            <>
              <dt className="text-mut">Pix Antecipado</dt>
              <dd className="text-right text-ok">−{formatReais(q.pixSavings)}</dd>
            </>
          )}
          <dt className="mt-2 border-t border-line pt-2 font-medium">Total</dt>
          <dd className="mt-2 border-t border-line pt-2 text-right font-serif text-2xl leading-none">{formatReais(total)}</dd>
          <dd className="col-span-2 mt-1 text-[13px] text-mut">
            {rate === "pix"
              ? `Pagamento integral via Pix (${formatReais(q.pix)})`
              : `Sinal de ${formatReais(q.deposit)} via Pix + ${formatReais(q.balance)} no check-in`}
          </dd>
        </dl>
        <p className="text-[12px] leading-snug text-mut">
          Ao solicitar, seguramos essas datas por {settings.holdHours} horas enquanto a pousada confirma pelo WhatsApp. Nada é cobrado agora.
        </p>
      </aside>
    </form>
  );
}

function Field({
  label,
  name,
  optional,
  error,
  children,
}: {
  label: string;
  name: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={name} className="text-[10.5px] font-medium uppercase tracking-[2px] text-mut">
        {label}
        {optional && <span className="normal-case tracking-normal"> (opcional)</span>}
      </label>
      {children}
      {error && <p className="text-[13px] text-err">{error}</p>}
    </div>
  );
}

// -----------------------------------------------------------------------------
// Etapa 3 — WhatsApp
// -----------------------------------------------------------------------------

function StepDone({ result }: { result: BookingResponse }) {
  const { close } = useBooking();
  const s = result.summary;
  const expires = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(
    new Date(result.expiresAt),
  );

  return (
    <div className="mx-auto max-w-lg py-6 text-center">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-navy text-white">
        <Check className="size-8" aria-hidden />
      </span>
      <h2 className="mt-5 font-serif text-[34px] leading-tight">Pronto! O pedido está montado</h2>
      <p className="mt-3 text-mut">
        Envie pelo WhatsApp para a pousada confirmar a disponibilidade e combinar o pagamento. Seguramos as datas até as {expires}.
      </p>

      <dl className="mx-auto mt-6 grid max-w-sm grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 rounded-2xl border border-line bg-white p-5 text-left text-sm">
        <dt className="text-mut">Pedido</dt>
        <dd className="font-mono font-medium">{result.code}</dd>
        <dt className="text-mut">Acomodação</dt>
        <dd>{s.roomName}</dd>
        <dt className="text-mut">Datas</dt>
        <dd>
          {brDate(s.checkIn)} → {brDate(s.checkOut)}
        </dd>
        <dt className="text-mut">Total</dt>
        <dd>{formatReais(s.total)}</dd>
      </dl>

      <a
        href={result.waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-site mt-6 h-14 w-full max-w-sm bg-wa px-8 text-[13px] text-ink hover:brightness-95"
      >
        <WhatsAppIcon className="size-5" /> Enviar pedido no WhatsApp
      </a>
      <button type="button" onClick={close} className="btn-site mx-auto mt-2 flex text-mut hover:text-ink">
        Fechar
      </button>
      <p className="mt-4 text-[12px] text-mut">A reserva só é confirmada depois da resposta da pousada.</p>
    </div>
  );
}
