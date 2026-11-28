import { ActionForm, Field, SubmitButton } from "@/components/form/action-form";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { roomStatusLabel } from "@/lib/format";
import type { Tables } from "@/types/database";
import { saveRoom } from "./actions";

type RoomTypeOption = Pick<Tables<"room_types">, "id" | "name">;

export function RoomForm({
  room,
  roomTypes,
}: {
  room?: Tables<"rooms">;
  roomTypes: RoomTypeOption[];
}) {
  return (
    <ActionForm action={saveRoom.bind(null, room?.id ?? null)} className="max-w-xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="number" label="Número">
          <Input id="number" name="number" defaultValue={room?.number} required />
        </Field>
        <Field name="floor" label="Andar">
          <Input id="floor" name="floor" type="number" defaultValue={room?.floor ?? ""} />
        </Field>
      </div>
      <Field name="room_type_id" label="Tipo de quarto">
        <NativeSelect id="room_type_id" name="room_type_id" defaultValue={room?.room_type_id ?? ""} required className="w-full">
          <NativeSelectOption value="" disabled>Selecione…</NativeSelectOption>
          {roomTypes.map((rt) => (
            <NativeSelectOption key={rt.id} value={rt.id}>{rt.name}</NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>
      <Field name="status" label="Status" hint="Quartos em manutenção ou inativos não aparecem como disponíveis.">
        <NativeSelect id="status" name="status" defaultValue={room?.status ?? "available"} className="w-full">
          {Object.entries(roomStatusLabel).map(([value, label]) => (
            <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>
      <Field name="notes" label="Observações internas">
        <Textarea id="notes" name="notes" defaultValue={room?.notes ?? ""} />
      </Field>
      <div>
        <SubmitButton>{room ? "Salvar alterações" : "Criar quarto"}</SubmitButton>
      </div>
    </ActionForm>
  );
}
