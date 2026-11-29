import { BedDouble, Users } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatBRL } from "@/lib/format";

type Props = {
  name: string;
  description: string | null;
  capacity: number;
  basePrice: number;
  footer?: React.ReactNode;
};

export function RoomTypeCard({ name, description, capacity, basePrice, footer }: Props) {
  return (
    <Card>
      <CardHeader>
        <div className="mb-2 flex aspect-video items-center justify-center rounded-md bg-muted text-muted-foreground">
          <BedDouble className="size-10" aria-hidden />
        </div>
        <CardTitle>{name}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Users className="size-4" aria-hidden /> até {capacity}{" "}
          {capacity === 1 ? "pessoa" : "pessoas"}
        </span>
        <span>
          <strong className="text-base">{formatBRL(basePrice)}</strong>
          <span className="text-muted-foreground"> / noite</span>
        </span>
      </CardContent>
      {footer && <CardFooter>{footer}</CardFooter>}
    </Card>
  );
}
