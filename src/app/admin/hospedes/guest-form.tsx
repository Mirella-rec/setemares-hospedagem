import { ActionForm, Field, SubmitButton } from "@/components/form/action-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Tables } from "@/types/database";
import { saveGuest } from "./actions";

export function GuestForm({ guest, back }: { guest?: Tables<"guests">; back?: string }) {
  return (
    <ActionForm action={saveGuest.bind(null, guest?.id ?? null)} className="max-w-xl">
      {back && <input type="hidden" name="voltar" value={back} />}
      <Field name="full_name" label="Nome completo">
        <Input id="full_name" name="full_name" defaultValue={guest?.full_name} required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="document" label="CPF / Passaporte">
          <Input id="document" name="document" defaultValue={guest?.document ?? ""} />
        </Field>
        <Field name="birth_date" label="Data de nascimento">
          <Input id="birth_date" name="birth_date" type="date" defaultValue={guest?.birth_date ?? ""} />
        </Field>
        <Field name="email" label="E-mail">
          <Input id="email" name="email" type="email" defaultValue={guest?.email ?? ""} />
        </Field>
        <Field name="phone" label="Telefone">
          <Input id="phone" name="phone" type="tel" defaultValue={guest?.phone ?? ""} />
        </Field>
      </div>
      <Field name="notes" label="Observações internas">
        <Textarea id="notes" name="notes" defaultValue={guest?.notes ?? ""} />
      </Field>
      <div>
        <SubmitButton>{guest ? "Salvar alterações" : "Cadastrar hóspede"}</SubmitButton>
      </div>
    </ActionForm>
  );
}
