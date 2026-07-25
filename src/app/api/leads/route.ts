import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { leadFormSchema, leadsQuerySchema } from "@/lib/validations/lead";
import type { ApiErrorResponse } from "@/types/lead";

/**
 * POST /api/leads
 * Public endpoint — the landing page form submits here. No auth required
 * by design: this is how prospects reach us in the first place.
 */
export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json<ApiErrorResponse>(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const parsed = leadFormSchema.safeParse(body);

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
    const lead = await prisma.lead.create({
      data: parsed.data,
    });

    return NextResponse.json(lead, { status: 201 });
  } catch (error) {
    console.error("[POST /api/leads]", error);
    return NextResponse.json<ApiErrorResponse>(
      { error: "Something went wrong while saving your message. Please try again." },
      { status: 500 }
    );
  }
}

/**
 * GET /api/leads?search=&status=&page=&limit=
 * Protected — admin only. Search matches name or email (case-insensitive).
 * Filtering and pagination happen server-side; the table never fetches
 * the full leads set client-side.
 */
export async function GET(request: NextRequest) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json<ApiErrorResponse>(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const parsed = leadsQuerySchema.safeParse({
    search: searchParams.get("search") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    page: searchParams.get("page") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json<ApiErrorResponse>(
      {
        error: "Invalid query parameters",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<
          string,
          string[]
        >,
      },
      { status: 400 }
    );
  }

  const { search, status, page, limit } = parsed.data;

  const where: Prisma.LeadWhereInput = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  try {
    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.lead.count({ where }),
    ]);

    return NextResponse.json({
      leads,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error("[GET /api/leads]", error);
    return NextResponse.json<ApiErrorResponse>(
      { error: "Failed to fetch leads" },
      { status: 500 }
    );
  }
}
