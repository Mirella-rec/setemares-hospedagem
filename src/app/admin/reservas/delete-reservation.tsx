"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { deleteRejectedReservation } from "./actions";

/**
 * Botão "Excluir" de um pedido recusado, com modal de confirmação.
 * `icon` é a versão da lista (botão redondo só com o ícone).
 */
export function DeleteReservation({
  id,
  guestName,
  code,
  returnTo = "list",
  icon = false,
}: {
  id: string;
  guestName: string;
  code: string | null;
  returnTo?: "list" | "detail";
  icon?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const openDialog = () => {
    setError(null);
    setOpen(true);
  };

  const confirm = () =>
    startTransition(async () => {
      const result = await deleteRejectedReservation(id, returnTo);
      if (result?.error) setError(result.error);
      else setOpen(false);
    });

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (pending) return;
        setOpen(o);
      }}
    >
      {icon ? (
        <button
          type="button"
          onClick={openDialog}
          aria-label={`Excluir pedido recusado de ${guestName}`}
          title="Excluir"
          className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="size-5" />
        </button>
      ) : (
        <Button variant="destructive" onClick={openDialog}>
          <Trash2 /> Excluir pedido
        </Button>
      )}

      <DialogContent>
        <div className="flex gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="size-5" />
          </span>
          <div className="grid gap-1">
            <DialogTitle>Excluir este pedido?</DialogTitle>
            <DialogDescription>
              O pedido de <strong className="text-foreground">{guestName}</strong>
              {code && <> (<span className="font-mono">{code}</span>)</>} será apagado do sistema.
            </DialogDescription>
          </div>
        </div>

        <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <strong>Esta ação é irreversível.</strong> O registro será apagado de vez e não poderá ser recuperado.
          O cadastro do hóspede continua.
        </p>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <DialogClose
            disabled={pending}
            className="inline-flex h-12 items-center justify-center rounded-xl border text-base font-medium hover:bg-muted disabled:opacity-60"
          >
            Cancelar
          </DialogClose>
          <button
            type="button"
            disabled={pending}
            onClick={confirm}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-red-600 text-base font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            <Trash2 className="size-5" />
            {pending ? "Excluindo…" : "Excluir de vez"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
