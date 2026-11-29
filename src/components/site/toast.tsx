"use client";

import { CheckCircle2, CircleAlert, X } from "lucide-react";
import { createContext, use, useCallback, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

type Toast = { id: number; title: string; body?: string; tone: "ok" | "error" };
type ToastApi = { notify: (t: Omit<Toast, "id" | "tone"> & { tone?: Toast["tone"] }) => void };

const ToastContext = createContext<ToastApi | null>(null);
let seq = 0;

/** Cartões no canto inferior esquerdo; somem sozinhos e são anunciados a leitores de tela. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const api = useMemo<ToastApi>(
    () => ({
      notify: ({ tone = "ok", ...t }) => {
        const id = ++seq;
        setToasts((list) => [...list.slice(-2), { id, tone, ...t }]);
        window.setTimeout(() => dismiss(id), 5000);
      },
    }),
    [dismiss],
  );

  return (
    <ToastContext value={api}>
      {children}
      <div aria-live="polite" className="site pointer-events-none fixed bottom-4 left-4 z-[60] flex w-[min(92vw,360px)] flex-col gap-2">
        {toasts.map((t) => {
          const Icon = t.tone === "ok" ? CheckCircle2 : CircleAlert;
          return (
            <div
              key={t.id}
              role="status"
              className={cn(
                "pointer-events-auto flex gap-3 border-l-4 bg-white p-4 font-site text-ink shadow-[0_12px_40px_rgba(20,35,28,0.18)] animate-pop-in",
                t.tone === "ok" ? "border-ok" : "border-err",
              )}
            >
              <Icon className={cn("mt-0.5 size-5 shrink-0", t.tone === "ok" ? "text-ok" : "text-err")} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-lg leading-tight">{t.title}</p>
                {t.body && <p className="mt-1 text-sm text-mut">{t.body}</p>}
              </div>
              <button type="button" onClick={() => dismiss(t.id)} aria-label="Fechar aviso" className="self-start text-mut hover:text-ink">
                <X className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext>
  );
}

export function useToast() {
  const ctx = use(ToastContext);
  if (!ctx) throw new Error("useToast precisa estar dentro de <ToastProvider>");
  return ctx;
}
