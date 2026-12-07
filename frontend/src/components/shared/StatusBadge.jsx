import { Badge } from "@/components/ui/badge";

const STATUS_CONFIG = {
  pending: { label: "Pending", variant: "warning", dot: "bg-[#D97706]" },
  confirmed: { label: "Confirmed", variant: "info", dot: "bg-[#005BD3]" },
  "in-progress": { label: "In Progress", variant: "purple", dot: "bg-[#6D28D9]" },
  completed: { label: "Completed", variant: "success", dot: "bg-[#008060]" },
  cancelled: { label: "Cancelled", variant: "danger", dot: "bg-[#D72C0D]" },
};

export function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || {
    label: status || "Unknown",
    variant: "default",
    dot: "bg-[#616161]",
  };

  return (
    <Badge variant={cfg.variant}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </Badge>
  );
}
