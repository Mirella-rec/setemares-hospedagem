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
      <Field name="description" label="Descrição" hint="Aparece no site público.">
        <Textarea id="description" name="description" defaultValue={roomType?.description ?? ""} />
      </Field>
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
