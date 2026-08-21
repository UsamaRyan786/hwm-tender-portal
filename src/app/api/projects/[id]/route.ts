import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Project } from "@/models/Project";
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  PROJECT_TYPES,
  canManageProjects,
} from "@/lib/projects";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { id } = await context.params;
    const project = await Project.findById(id)
      .populate("managerId", "name role email")
      .populate("memberIds", "name role email")
      .populate("createdBy", "name role")
      .lean();

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({
      project: { ...project, id: String(project._id) },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth();
    if (!session?.user || !canManageProjects(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;

    if (
      body.status &&
      !PROJECT_STATUSES.includes(body.status as (typeof PROJECT_STATUSES)[number])
    ) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    if (
      body.projectType &&
      !PROJECT_TYPES.includes(body.projectType as (typeof PROJECT_TYPES)[number])
    ) {
      return NextResponse.json({ error: "Invalid project type" }, { status: 400 });
    }
    if (
      body.priority &&
      !PROJECT_PRIORITIES.includes(
        body.priority as (typeof PROJECT_PRIORITIES)[number],
      )
    ) {
      return NextResponse.json({ error: "Invalid priority" }, { status: 400 });
    }

    const update: Record<string, unknown> = {};
    for (const key of [
      "name",
      "projectCode",
      "description",
      "scope",
      "client",
      "clientContact",
      "clientEmail",
      "clientPhone",
      "location",
      "city",
      "projectType",
      "priority",
      "status",
      "currency",
      "managerId",
      "memberIds",
      "linkedTenderNo",
      "notes",
    ]) {
      if (body[key] !== undefined) update[key] = body[key];
    }

    if (body.startDate !== undefined) {
      update.startDate = body.startDate ? new Date(String(body.startDate)) : null;
    }
    if (body.endDate !== undefined) {
      update.endDate = body.endDate ? new Date(String(body.endDate)) : null;
    }
    if (body.budget !== undefined) {
      update.budget =
        body.budget === "" || body.budget == null ? null : Number(body.budget);
    }
    if (body.spent !== undefined) {
      update.spent =
        body.spent === "" || body.spent == null ? 0 : Number(body.spent);
    }
    if (body.contractValue !== undefined) {
      update.contractValue =
        body.contractValue === "" || body.contractValue == null
          ? null
          : Number(body.contractValue);
    }

    if (typeof body.updateNote === "string" && body.updateNote.trim()) {
      await Project.findByIdAndUpdate(id, {
        $push: {
          updates: {
            body: body.updateNote.trim(),
            userId: session.user.id,
            userName: session.user.name || "User",
          },
        },
      });
    }

    const project = await Project.findByIdAndUpdate(id, update, {
      new: true,
    })
      .populate("managerId", "name role email")
      .populate("memberIds", "name role email")
      .lean();

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({
      project: { ...project, id: String(project._id) },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only Admin can delete projects" },
        { status: 403 },
      );
    }

    await connectDB();
    const { id } = await context.params;
    await Project.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
