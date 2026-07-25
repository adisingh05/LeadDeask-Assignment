import type { Lead, LeadStatus } from "@prisma/client";

export type { Lead, LeadStatus };

/**
 * What the client actually receives: JSON.stringify turns Date into a
 * string, so client-side code should use this type, not `Lead` directly.
 */
export type SerializedLead = Omit<Lead, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};

export type LeadListResponse = {
  leads: SerializedLead[];
  total: number;
  page: number;
  limit: number;
};

export type ApiErrorResponse = {
  error: string;
  fieldErrors?: Record<string, string[]>;
};
