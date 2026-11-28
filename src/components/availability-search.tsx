import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  defaultCheckIn?: string;
  defaultCheckOut?: string;
  defaultGuests?: number;
};

/** Formulário GET para /reservar — funciona sem JavaScript. */
export function AvailabilitySearch({
  defaultCheckIn,
  defaultCheckOut,
  defaultGuests = 2,
}: Props) {
  return (
    <form
      action="/reservar"
      className="grid gap-3 rounded-xl border bg-card p-4 shadow-sm sm:grid-cols-[1fr_1fr_120px_auto] sm:items-end"
    >
      <div className="grid gap-1.5">
        <Label htmlFor="check_in">Check-in</Label>
        <Input id="check_in" name="check_in" type="date" required defaultValue={defaultCheckIn} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="check_out">Check-out</Label>
        <Input id="check_out" name="check_out" type="date" required defaultValue={defaultCheckOut} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="guests">Hóspedes</Label>
        <Input id="guests" name="guests" type="number" min={1} max={10} defaultValue={defaultGuests} />
      </div>
      <Button type="submit" size="lg">
        Ver disponibilidade
      </Button>
    </form>
  );
}
