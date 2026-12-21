import { ActionForm, Field, SubmitButton } from "@/components/form/action-form";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { roomStatusLabel } from "@/lib/format";
import type { Tables } from "@/types/database";
import { saveRoom } from "./actions";

export type RoomWithDetails = Tables<"rooms"> & { room_types: Tables<"room_types"> | null };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-4">
      <legend className="mb-1 text-sm font-medium text-muted-foreground">{title}</legend>
      {children}
    </fieldset>
  );
}

export function RoomForm({ room }: { room?: RoomWithDetails }) {
  const t = room?.room_types;
  return (
    <ActionForm action={saveRoom.bind(null, room?.id ?? null)} className="max-w-xl">
      <Section title="No site">
        <Field name="name" label="Nome">
          <Input id="name" name="name" placeholder="Suíte 4" defaultValue={t?.name ?? room?.number} required />
        </Field>
        <Field name="description" label="Descrição" hint="Aparece no site público.">
          <Textarea id="description" name="description" defaultValue={t?.description ?? ""} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="beds" label="Camas">
            <Input id="beds" name="beds" placeholder="1 casal + 1 beliche" defaultValue={t?.beds ?? ""} />
          </Field>
          <Field name="highlight" label="Diferencial" hint="Ex.: Cozinha equipada">
            <Input id="highlight" name="highlight" defaultValue={t?.highlight ?? ""} />
          </Field>
          <Field name="badge" label="Selo" hint="Ex.: Mais pedida">
            <Input id="badge" name="badge" defaultValue={t?.badge ?? ""} />
          </Field>
          <Field name="sort_order" label="Ordem no site">
            <Input id="sort_order" name="sort_order" type="number" min={0} inputMode="numeric" defaultValue={t?.sort_order ?? 0} />
          </Field>
        </div>
        <Field
          name="slug"
          label="Identificador"
          hint="Usado em links e cupons (ex.: suite-1). Deixe em branco para gerar a partir do nome."
        >
          <Input id="slug" name="slug" defaultValue={t?.slug ?? ""} />
        </Field>
      </Section>

      <Separator />

      <Section title="Preço e capacidade">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="capacity" label="Capacidade (pessoas)">
            <Input id="capacity" name="capacity" type="number" min={1} max={20} inputMode="numeric" defaultValue={t?.capacity ?? 2} required />
          </Field>
          <Field name="base_price" label="Diária (R$)">
            <Input id="base_price" name="base_price" type="number" min={0} step="0.01" inputMode="decimal" defaultValue={t?.base_price} required />
          </Field>
        </div>
      </Section>

      <Separator />

      <Section title="Operação">
        <Field
          name="status"
          label="Status"
          hint="Em manutenção o quarto não recebe reservas; inativo também some do site."
        >
          <NativeSelect id="status" name="status" defaultValue={room?.status ?? "available"} className="w-full">
            {Object.entries(roomStatusLabel).map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field name="notes" label="Observações internas">
          <Textarea id="notes" name="notes" defaultValue={room?.notes ?? ""} />
        </Field>
      </Section>

      <div>
        <SubmitButton>{room ? "Salvar alterações" : "Criar quarto"}</SubmitButton>
      </div>
    </ActionForm>
  );
}
