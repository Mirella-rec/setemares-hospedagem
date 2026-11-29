/** Exibido instantaneamente ao navegar entre páginas do painel. */
export default function AdminLoading() {
  return (
    <div className="grid gap-4" aria-busy="true" aria-live="polite">
      <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
      <div className="h-4 w-72 animate-pulse rounded-md bg-muted" />
      <div className="mt-4 h-64 animate-pulse rounded-lg bg-muted" />
      <span className="sr-only">Carregando…</span>
    </div>
  );
}
