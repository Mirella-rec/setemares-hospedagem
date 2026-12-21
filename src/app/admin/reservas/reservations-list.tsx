"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, ChevronRight, X } from "lucide-react";
import { ReservationStatusBadge } from "@/components/reservation-status-badge";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatBRL, formatDate, nightsBetween } from "@/lib/format";
import type { ReservationStatus } from "@/lib/reservations";
import { cn } from "@/lib/utils";
import { updateReservationStatus } from "./actions";
import { DeleteReservation } from "./delete-reservation";

export type ReservationRow = {
  id: string;
  code: string | null;
  guestName: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  people: number;
  total: number;
  status: ReservationStatus;
};

/**
 * Lista de reservas. Pedidos aguardando aprovação abrem um modal com
 * Aprovar / Recusar (tocar na linha ou nos botões ✓ / ✕); os demais levam aos detalhes.
 * No celular a lista vira cards, para as ações não ficarem fora da tela.
 */
export function ReservationsList({ rows }: { rows: ReservationRow[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<ReservationRow | null>(null);
  const [open, setOpen] = useState(false);

  const openRow = (r: ReservationRow) => {
    if (r.status === "pending") {
      setSelected(r);
      setOpen(true);
    } else {
      router.push(`/admin/reservas/${r.id}`);
    }
  };

  return (
    <>
      {/* Celular */}
      <ul className="grid gap-2 sm:hidden">
        {rows.map((r) => (
          <li key={r.id} className="flex items-stretch rounded-lg border">
            <button
              type="button"
              onClick={() => openRow(r)}
              className="min-w-0 flex-1 p-3 text-left active:bg-muted"
            >
              <div className="flex items-center gap-2">
                <span className="truncate font-medium">{r.guestName}</span>
                <ReservationStatusBadge status={r.status} />
              </div>
              <p className="mt-0.5 truncate text-sm">{r.roomName}</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(r.checkIn)} → {formatDate(r.checkOut)} · {formatBRL(r.total)}
              </p>
            </button>
            <div className="flex items-center gap-2 pr-3">
              {r.status === "pending" ? (
                <QuickActions row={r} onOpen={openRow} />
              ) : r.status === "rejected" ? (
                <RowDelete row={r} />
              ) : (
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              )}
            </div>
          </li>
        ))}
      </ul>

      {/* Desktop */}
      <div className="hidden sm:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hóspede</TableHead>
              <TableHead>Quarto</TableHead>
              <TableHead>Check-in</TableHead>
              <TableHead>Check-out</TableHead>
              <TableHead className="text-right">Pessoas</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} className="cursor-pointer" onClick={() => openRow(r)}>
                <TableCell className="font-medium">
                  <Link
                    href={`/admin/reservas/${r.id}`}
                    className="hover:underline"
                    onClick={(e) => {
                      // Pendente: o clique abre o modal em vez de navegar
                      if (r.status === "pending") e.preventDefault();
                    }}
                  >
                    {r.guestName}
                  </Link>
                  {r.code && <div className="font-mono text-xs text-muted-foreground">{r.code}</div>}
                </TableCell>
                <TableCell>{r.roomName}</TableCell>
                <TableCell>{formatDate(r.checkIn)}</TableCell>
                <TableCell>{formatDate(r.checkOut)}</TableCell>
                <TableCell className="text-right tabular-nums">{r.people}</TableCell>
                <TableCell className="text-right tabular-nums">{formatBRL(r.total)}</TableCell>
                <TableCell className="text-center">
                  <ReservationStatusBadge status={r.status} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    {r.status === "pending" ? (
                      <QuickActions row={r} onOpen={openRow} />
                    ) : r.status === "rejected" ? (
                      <RowDelete row={r} />
                    ) : (
                      <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {rows.length === 0 && <p className="py-6 text-center text-muted-foreground">Nenhuma reserva.</p>}

      <Dialog open={open} onOpenChange={setOpen} onOpenChangeComplete={(o) => !o && setSelected(null)}>
        {selected && <ApprovalContent row={selected} onDone={() => setOpen(false)} />}
      </Dialog>
    </>
  );
}

/**
 * Excluir pedido recusado. O wrapper barra a propagação: eventos do modal (que fica
 * num portal) ainda sobem pela árvore do React e abririam os detalhes da linha.
 */
function RowDelete({ row }: { row: ReservationRow }) {
  return (
    <span className="contents" onClick={(e) => e.stopPropagation()}>
      <DeleteReservation id={row.id} guestName={row.guestName} code={row.code} icon />
    </span>
  );
}

/** Botões redondos ✓ / ✕: os dois abrem o modal de decisão. */
function QuickActions({ row, onOpen }: { row: ReservationRow; onOpen: (r: ReservationRow) => void }) {
  const open = (e: React.MouseEvent) => {
    e.stopPropagation();
    onOpen(row);
  };
  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={`Aprovar pedido de ${row.guestName}`}
        title="Aprovar"
        className="inline-flex size-10 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
      >
        <Check className="size-5" strokeWidth={3} />
      </button>
      <button
        type="button"
        onClick={open}
        aria-label={`Recusar pedido de ${row.guestName}`}
        title="Recusar"
        className="inline-flex size-10 items-center justify-center rounded-full bg-red-600 text-white shadow-sm hover:bg-red-700"
      >
        <X className="size-5" strokeWidth={3} />
      </button>
    </>
  );
}

function ApprovalContent({ row, onDone }: { row: ReservationRow; onDone: () => void }) {
  const [pending, startTransition] = useTransition();
  const [choice, setChoice] = useState<"confirmed" | "rejected" | null>(null);
  const nights = nightsBetween(row.checkIn, row.checkOut);

  const decide = (to: "confirmed" | "rejected") => {
    setChoice(to);
    startTransition(async () => {
      await updateReservationStatus(row.id, to, "list");
      onDone();
    });
  };

  return (
    <DialogContent>
      <div className="grid gap-1">
        <DialogTitle>Deseja aprovar ou recusar este pedido?</DialogTitle>
        <DialogDescription>Recusar libera as datas para outros hóspedes.</DialogDescription>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-lg bg-muted/60 p-4 text-sm">
        <dt className="text-muted-foreground">Hóspede</dt>
        <dd className="font-medium">{row.guestName}</dd>
        {row.code && (
          <>
            <dt className="text-muted-foreground">Pedido</dt>
            <dd className="font-mono">{row.code}</dd>
          </>
        )}
        <dt className="text-muted-foreground">Quarto</dt>
        <dd>{row.roomName}</dd>
        <dt className="text-muted-foreground">Datas</dt>
        <dd>
          {formatDate(row.checkIn)} → {formatDate(row.checkOut)} ({nights} {nights === 1 ? "noite" : "noites"})
        </dd>
        <dt className="text-muted-foreground">Pessoas</dt>
        <dd>{row.people}</dd>
        <dt className="text-muted-foreground">Total</dt>
        <dd className="font-medium">{formatBRL(row.total)}</dd>
      </dl>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() => decide("rejected")}
          className={cn(
            "inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-red-600 text-base font-semibold text-white hover:bg-red-700 disabled:opacity-60",
          )}
        >
          <X className="size-5" strokeWidth={3} />
          {pending && choice === "rejected" ? "Recusando…" : "Recusar"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => decide("confirmed")}
          className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-base font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          <Check className="size-5" strokeWidth={3} />
          {pending && choice === "confirmed" ? "Aprovando…" : "Aprovar"}
        </button>
      </div>

      <Link
        href={`/admin/reservas/${row.id}`}
        className="justify-self-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        Ver detalhes do pedido
      </Link>
    </DialogContent>
  );
}
