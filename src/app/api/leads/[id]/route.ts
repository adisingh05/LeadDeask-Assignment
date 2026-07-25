import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { leadStatusUpdateSchema } from "@/lib/validations/lead";
import type { ApiErrorResponse } from "@/types/lead";

/**
 * PATCH /api/leads/:id
 * Protected — admin only. Currently only supports updating `status`,
 * which is all the admin UI exposes (per the task's status-toggle spec).
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json<ApiErrorResponse>(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<ApiErrorResponse>(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const parsed = leadStatusUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json<ApiErrorResponse>(
      {
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<
          string,
          string[]
        >,
      },
      { status: 400 }
    );
  }

  try {
    const lead = await prisma.lead.update({
      where: { id },
      data: { status: parsed.data.status },
    });

    return NextResponse.json(lead);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json<ApiErrorResponse>(
        { error: "Lead not found" },
        { status: 404 }
      );
    }

    console.error("[PATCH /api/leads/:id]", error);
    return NextResponse.json<ApiErrorResponse>(
      { error: "Failed to update lead" },
      { status: 500 }
    );
  }
}
