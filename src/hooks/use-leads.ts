import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { LeadFormValues, LeadStatusUpdateValues } from "@/lib/validations/lead";
import type { ApiErrorResponse, LeadListResponse, LeadStatus, SerializedLead } from "@/types/lead";

class ApiError extends Error {
  fieldErrors?: Record<string, string[]>;

  constructor(message: string, fieldErrors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.fieldErrors = fieldErrors;
  }
}

async function createLead(values: LeadFormValues): Promise<SerializedLead> {
  const res = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });

  const data = await res.json();

  if (!res.ok) {
    const err = data as ApiErrorResponse;
    throw new ApiError(err.error ?? "Something went wrong", err.fieldErrors);
  }

  return data as SerializedLead;
}

export function useCreateLead() {
  return useMutation({
    mutationFn: createLead,
  });
}

export type LeadsFilters = {
  search: string;
  status?: LeadStatus;
  page: number;
  limit: number;
};

async function fetchLeads(filters: LeadsFilters): Promise<LeadListResponse> {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.status) params.set("status", filters.status);
  params.set("page", String(filters.page));
  params.set("limit", String(filters.limit));

  const res = await fetch(`/api/leads?${params.toString()}`);
  const data = await res.json();

  if (!res.ok) {
    const err = data as ApiErrorResponse;
    throw new ApiError(err.error ?? "Failed to load leads");
  }

  return data as LeadListResponse;
}

export function useLeads(filters: LeadsFilters) {
  return useQuery({
    queryKey: ["leads", filters],
    queryFn: () => fetchLeads(filters),
    placeholderData: (previousData) => previousData,
  });
}

async function updateLeadStatus({
  id,
  status,
}: {
  id: string;
} & LeadStatusUpdateValues): Promise<SerializedLead> {
  const res = await fetch(`/api/leads/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  const data = await res.json();

  if (!res.ok) {
    const err = data as ApiErrorResponse;
    throw new ApiError(err.error ?? "Failed to update status");
  }

  return data as SerializedLead;
}

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateLeadStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}
