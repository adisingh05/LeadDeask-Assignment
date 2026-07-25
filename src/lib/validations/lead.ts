import { z } from "zod";

/**
 * Budget range is a fixed set of bands rather than free text.
 * Assumption (per task brief: "assumptions are part of the test"):
 * a closed set gives cleaner filtering/reporting for the admin side
 * than free-form budget text would, and is realistic for a lead-qual form.
 */
export const BUDGET_RANGES = [
  "<$1k",
  "$1k–5k",
  "$5k–20k",
  "$20k+",
] as const;

export const LEAD_STATUSES = ["NEW", "CONTACTED", "CLOSED"] as const;

export const leadFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be under 100 characters"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address")
    .max(254, "Email is too long"),
  budgetRange: z.enum(BUDGET_RANGES, {
    message: "Select a budget range",
  }),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a bit more — at least 10 characters")
    .max(2000, "Message must be under 2000 characters"),
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;

/**
 * Status update payload for PATCH /api/leads/:id (Step 6).
 * Defined here now so it lives alongside the rest of the lead validation.
 */
export const leadStatusUpdateSchema = z.object({
  status: z.enum(LEAD_STATUSES, {
    message: "Status must be NEW, CONTACTED, or CLOSED",
  }),
});

export type LeadStatusUpdateValues = z.infer<typeof leadStatusUpdateSchema>;

/**
 * Query params for GET /api/leads (search, filter, pagination).
 */
export const leadsQuerySchema = z.object({
  search: z.string().trim().max(254).optional().default(""),
  status: z.enum(LEAD_STATUSES).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export type LeadsQueryValues = z.infer<typeof leadsQuerySchema>;
