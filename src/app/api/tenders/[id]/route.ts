import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canUpdatePipeline, PIPELINE_STATUSES } from "@/lib/roles";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user || !canUpdatePipeline(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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

  const tender = await prisma.tender.update({
    where: { id },
    data: {
      ...(body.pipelineStatus
        ? { pipelineStatus: body.pipelineStatus }
        : {}),
    },
  });

  if (body.note?.trim()) {
    await prisma.tenderNote.create({
      data: {
        tenderId: id,
        userId: session.user.id,
        body: body.note.trim(),
      },
    });
  }

  if (body.assignUserId) {
    await prisma.tenderAssignment.upsert({
      where: {
        tenderId_userId: { tenderId: id, userId: body.assignUserId },
      },
      update: { roleHint: session.user.role },
      create: {
        tenderId: id,
        userId: body.assignUserId,
        roleHint: session.user.role,
      },
    });
  }

  return NextResponse.json({ ok: true, tender });
}
