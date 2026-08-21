import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Tender } from "@/models/Tender";
import { User } from "@/models/User";
import { canUpdatePipeline, PIPELINE_STATUSES } from "@/lib/roles";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth();
    if (!session?.user || !canUpdatePipeline(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { id } = await context.params;
    const body = (await request.json()) as {
      pipelineStatus?: string;
      note?: string;
      assignUserId?: string | null;
    };

    if (
      body.pipelineStatus &&
      !PIPELINE_STATUSES.includes(
        body.pipelineStatus as (typeof PIPELINE_STATUSES)[number],
      )
    ) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const tender = await Tender.findById(id);
    if (!tender) {
      return NextResponse.json({ error: "Tender not found" }, { status: 404 });
    }

    if (body.pipelineStatus) {
      tender.pipelineStatus = body.pipelineStatus;
    }

    if (body.note?.trim()) {
      tender.notes.push({
        userId: session.user.id,
        body: body.note.trim(),
        userName: session.user.name || "User",
        userRole: session.user.role,
      } as never);
    }

    if (body.assignUserId) {
      const assignee = await User.findById(body.assignUserId).lean();
      if (!assignee) {
        return NextResponse.json({ error: "User not found" }, { status: 400 });
      }
      const existing = tender.assignments.find(
        (a: { userId?: unknown }) => String(a.userId) === body.assignUserId,
      );
      if (existing) {
        existing.roleHint = session.user.role;
        existing.userName = assignee.name;
        existing.userRole = assignee.role;
        existing.userEmail = assignee.email;
      } else {
        tender.assignments.push({
          userId: assignee._id,
          roleHint: session.user.role,
          userName: assignee.name,
          userRole: assignee.role,
          userEmail: assignee.email,
          assignedAt: new Date(),
        } as never);
      }
    }

    await tender.save();
    return NextResponse.json({
      ok: true,
      tender: { id: String(tender._id), pipelineStatus: tender.pipelineStatus },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
