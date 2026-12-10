"use client";

import { useEffect, useState } from "react";

/**
 * Seletor temporário para comparar fontes de título.
 * Aparece em desenvolvimento ou com ?fontes na URL (ex.: no preview da Vercel).
 * Remova este componente quando a fonte for escolhida.
 */
const options = [
  { id: "", label: "DM Serif (atual)" },
  { id: "geist", label: "Geist" },
  { id: "inter", label: "Inter" },
  { id: "manrope", label: "Manrope" },
  { id: "helvetica", label: "Helvetica" },
] as const;

const KEY = "title-font";

function apply(id: string) {
  if (id) document.documentElement.dataset.titleFont = id;
  else delete document.documentElement.dataset.titleFont;
}

export function FontTester() {
  const [enabled, setEnabled] = useState(false);
  const [font, setFont] = useState("");

  useEffect(() => {
    const on = process.env.NODE_ENV === "development" || new URLSearchParams(location.search).has("fontes");
    if (!on) return;
    const saved = localStorage.getItem(KEY) ?? "";
    apply(saved);
    // Lê o ambiente do navegador depois da hidratação.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnabled(true);
    setFont(saved);
  }, []);

  if (!enabled) return null;
  return (
    <div className="fixed bottom-4 left-4 z-[60] rounded-2xl border border-line bg-white p-3 text-[13px] text-ink shadow-pop">
      <p className="mb-2 font-bold">Fonte dos títulos (teste)</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={o.id || "atual"}
            type="button"
            aria-pressed={font === o.id}
            onClick={() => {
              apply(o.id);
              setFont(o.id);
              localStorage.setItem(KEY, o.id);
            }}
            className={
              "rounded-full border px-3 py-1 " +
              (font === o.id ? "border-ink bg-ink text-white" : "border-line hover:bg-sand")
            }
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
