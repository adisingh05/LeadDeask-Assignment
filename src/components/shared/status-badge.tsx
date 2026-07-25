import { Badge } from "@/components/ui/badge";
import type { LeadStatus } from "@/types/lead";

const STATUS_STYLES: Record<LeadStatus, { label: string; variant: "warning" | "secondary" | "success" }> = {
  NEW: { label: "New", variant: "warning" },
  CONTACTED: { label: "Contacted", variant: "secondary" },
  CLOSED: { label: "Closed", variant: "success" },
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  const { label, variant } = STATUS_STYLES[status];
  return <Badge variant={variant}>{label}</Badge>;
}
