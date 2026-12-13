import { Badge } from "@/components/ui/badge";
import { reservationStatusLabel } from "@/lib/format";
import type { ReservationStatus } from "@/lib/reservations";
import { cn } from "@/lib/utils";

const styles: Record<ReservationStatus, string> = {
  pending: "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200",
  deposit_paid: "bg-violet-100 text-violet-900 dark:bg-violet-500/20 dark:text-violet-200",
  confirmed: "bg-sky-100 text-sky-900 dark:bg-sky-500/20 dark:text-sky-200",
  checked_in: "bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200",
  checked_out: "bg-muted text-muted-foreground",
  cancelled: "bg-destructive/10 text-destructive",
  rejected: "bg-destructive/10 text-destructive",
  expired: "bg-muted text-muted-foreground line-through",
};

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  return (
    <Badge variant="secondary" className={cn(styles[status])}>
      {reservationStatusLabel[status]}
    </Badge>
  );
}
