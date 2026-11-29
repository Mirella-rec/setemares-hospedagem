import { ActionForm, Field, SubmitButton } from "@/components/form/action-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Tables } from "@/types/database";
import { saveRoomType } from "./actions";

export function RoomTypeForm({ roomType }: { roomType?: Tables<"room_types"> }) {
  return (
    <ActionForm action={saveRoomType.bind(null, roomType?.id ?? null)} className="max-w-xl">
      <Field name="name" label="Nome">
        <Input id="name" name="name" defaultValue={roomType?.name} required />
      </Field>
      <Field
        name="slug"
        label="Identificador"
        hint="Usado em links e cupons (ex.: suite-master). Deixe em branco para gerar a partir do nome."
      >
        <Input id="slug" name="slug" defaultValue={roomType?.slug ?? ""} />
      </Field>
      <Field name="description" label="Descrição" hint="Aparece no site público.">
        <Textarea id="description" name="description" defaultValue={roomType?.description ?? ""} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="beds" label="Camas">
          <Input id="beds" name="beds" placeholder="1 casal + 2 solteiro" defaultValue={roomType?.beds ?? ""} />
        </Field>
        <Field name="area_m2" label="Área (m²)">
          <Input id="area_m2" name="area_m2" type="number" min={1} defaultValue={roomType?.area_m2 ?? ""} />
        </Field>
        <Field name="highlight" label="Diferencial" hint="Ex.: Varanda com vista">
          <Input id="highlight" name="highlight" defaultValue={roomType?.highlight ?? ""} />
        </Field>
        <Field name="badge" label="Selo" hint="Ex.: Mais pedida">
          <Input id="badge" name="badge" defaultValue={roomType?.badge ?? ""} />
        </Field>
        <Field name="sort_order" label="Ordem no site">
          <Input id="sort_order" name="sort_order" type="number" min={0} defaultValue={roomType?.sort_order ?? 0} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="capacity" label="Capacidade (pessoas)">
          <Input id="capacity" name="capacity" type="number" min={1} max={20} defaultValue={roomType?.capacity ?? 2} required />
        </Field>
        <Field name="base_price" label="Diária (R$)">
          <Input id="base_price" name="base_price" type="number" min={0} step="0.01" defaultValue={roomType?.base_price} required />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={roomType?.active ?? true} className="size-4 accent-primary" />
        Ativo (visível e reservável no site)
      </label>
      <div>
        <SubmitButton>{roomType ? "Salvar alterações" : "Criar tipo de quarto"}</SubmitButton>
      </div>
    </ActionForm>
  );
}
