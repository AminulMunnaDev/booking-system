import { Badge } from "@/components/ui/badge";

const styles = {
  CONFIRMED: "bg-emerald-100 text-[#00875A]",
  PENDING: "bg-amber-100 text-amber-800",
  CANCELLED: "bg-rose-100 text-rose-700",
};

export default function StatusBadge({ status }) {
  return (
    <Badge variant="secondary" className={styles[status]}>
      {status}
    </Badge>
  );
}
