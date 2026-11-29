"use client";

import { createContext, use, useActionState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { FormState } from "@/lib/form-state";
import { cn } from "@/lib/utils";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

const FormContext = createContext<{ state: FormState; pending: boolean }>({
  state: undefined,
  pending: false,
});

/**
 * Formulário ligado a uma Server Action. Envia via transition para não
 * limpar os campos quando a action retorna erro.
 */
export function ActionForm({
  action,
  children,
  className,
}: {
  action: Action;
  children: React.ReactNode;
  className?: string;
}) {
  const [state, formAction] = useActionState(action, undefined);
  const [pending, startTransition] = useTransition();

  return (
    <FormContext value={{ state, pending }}>
      <form
        className={cn("grid gap-4", className)}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => formAction(data));
        }}
      >
        {state?.error && (
          <p
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {state.error}
          </p>
        )}
        {children}
      </form>
    </FormContext>
  );
}

export function Field({
  name,
  label,
  hint,
  children,
  className,
}: {
  name: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { state } = use(FormContext);
  const error = state?.fieldErrors?.[name]?.[0];

  return (
    <div className={cn("grid content-start gap-1.5", className)} data-invalid={error ? "" : undefined}>
      <Label htmlFor={name}>{label}</Label>
      {children}
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

export function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = use(FormContext);
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Salvando…" : children}
    </Button>
  );
}
