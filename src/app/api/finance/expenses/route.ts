import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ExpenseClaim } from "@/models/ExpenseClaim";
import { canManageFinance } from "@/lib/roles";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_STATUSES,
} from "@/lib/business-flow";

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const mine = searchParams.get("mine") === "1";
    const status = searchParams.get("status");

    const filter: Record<string, unknown> = {};
    if (mine || !canManageFinance(session.user.role)) {
      filter.employeeId = session.user.id;
    }
    if (
      status &&
      EXPENSE_STATUSES.includes(status as (typeof EXPENSE_STATUSES)[number])
    ) {
      filter.status = status;
    }

    const claims = await ExpenseClaim.find(filter)
      .populate("employeeId", "name email role department")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return NextResponse.json({
      claims: claims.map((c) => ({
        id: String(c._id),
        employee:
          c.employeeId && typeof c.employeeId === "object"
            ? {
                id: String((c.employeeId as { _id: unknown })._id),
                name: (c.employeeId as { name?: string }).name,
                email: (c.employeeId as { email?: string }).email,
                role: (c.employeeId as { role?: string }).role,
                department: (c.employeeId as { department?: string }).department,
              }
            : null,
        title: c.title,
        category: c.category,
        amount: c.amount,
        currency: c.currency,
        expenseDate: c.expenseDate,
        description: c.description,
        status: c.status,
        reviewNote: c.reviewNote,
        createdAt: c.createdAt,
      })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = (await request.json()) as {
      title?: string;
      category?: string;
      amount?: number;
      expenseDate?: string;
      description?: string;
      projectId?: string | null;
      tenderId?: string | null;
    };

    if (!body.title?.trim() || typeof body.amount !== "number" || !body.expenseDate) {
      return NextResponse.json(
        { error: "title, amount and expenseDate are required" },
        { status: 400 },
      );
    }

    const category =
      body.category &&
      EXPENSE_CATEGORIES.includes(
        body.category as (typeof EXPENSE_CATEGORIES)[number],
      )
        ? body.category
        : "OTHER";

    const claim = await ExpenseClaim.create({
      employeeId: session.user.id,
      title: body.title.trim(),
      category,
      amount: body.amount,
      expenseDate: new Date(body.expenseDate),
      description: body.description?.trim() || "",
      projectId: body.projectId || null,
      tenderId: body.tenderId || null,
      status: "PENDING",
    });

    return NextResponse.json(
      { ok: true, id: String(claim._id), status: claim.status },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session?.user || !canManageFinance(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = (await request.json()) as {
      claimId?: string;
      status?: "APPROVED" | "REJECTED" | "PAID" | "PENDING";
      reviewNote?: string;
    };

    if (!body.claimId || !body.status) {
      return NextResponse.json(
        { error: "claimId and status are required" },
        { status: 400 },
      );
    }

    const claim = await ExpenseClaim.findById(body.claimId);
    if (!claim) {
      return NextResponse.json({ error: "Claim not found" }, { status: 404 });
    }

    claim.status = body.status;
    claim.reviewedBy = session.user.id as never;
    claim.reviewedAt = new Date();
    if (body.reviewNote !== undefined) claim.reviewNote = body.reviewNote;
    await claim.save();

    return NextResponse.json({ ok: true, id: String(claim._id), status: claim.status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
