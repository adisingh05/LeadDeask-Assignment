"use client";

import { toast } from "sonner";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUpdateLeadStatus } from "@/hooks/use-leads";
import { LEAD_STATUSES } from "@/lib/validations/lead";
import type { LeadStatus, SerializedLead } from "@/types/lead";

const STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  CLOSED: "Closed",
};

export function StatusDropdown({ lead }: { lead: SerializedLead }) {
  const updateStatus = useUpdateLeadStatus();

  return (
    <Select
      value={lead.status}
      disabled={updateStatus.isPending}
      onValueChange={(value) => {
        const status = value as LeadStatus;
        updateStatus.mutate(
          { id: lead.id, status },
          {
            onError: (error) => {
              toast.error("Couldn't update status", {
                description: error.message,
              });
            },
          }
        );
      }}
    >
      <SelectTrigger size="sm" className="w-[130px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {LEAD_STATUSES.map((status) => (
          <SelectItem key={status} value={status}>
            {STATUS_LABELS[status]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
