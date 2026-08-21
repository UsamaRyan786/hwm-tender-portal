import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Project } from "@/models/Project";
import { User } from "@/models/User";
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  PROJECT_TYPES,
  canManageProjects,
} from "@/lib/projects";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const filter =
      session.user.role === "ADMIN"
        ? {}
        : {
            $or: [
              { createdBy: session.user.id },
              { managerId: session.user.id },
              { memberIds: session.user.id },
            ],
          };

    const projects = await Project.find(filter)
      .sort({ updatedAt: -1 })
      .populate("managerId", "name role")
      .populate("memberIds", "name role")
      .populate("createdBy", "name role")
      .lean();

    return NextResponse.json({
      projects: projects.map((p) => ({ ...p, id: String(p._id) })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user || !canManageProjects(session.user.role)) {
      return NextResponse.json(
        { error: "Not allowed to create projects" },
        { status: 403 },
      );
    }

    await connectDB();
    const body = (await request.json()) as Record<string, unknown>;
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Project name is required" }, { status: 400 });
    }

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

    const managerId = (body.managerId as string) || session.user.id;
    const manager = await User.findById(managerId).lean();
    if (!manager) {
      return NextResponse.json({ error: "Manager not found" }, { status: 400 });
    }

    const project = await Project.create({
      name,
      projectCode: String(body.projectCode || "").trim(),
      description: String(body.description || "").trim(),
      scope: String(body.scope || "").trim(),
      client: String(body.client || "").trim(),
      clientContact: String(body.clientContact || "").trim(),
      clientEmail: String(body.clientEmail || "").trim(),
      clientPhone: String(body.clientPhone || "").trim(),
      location: String(body.location || "").trim(),
      city: String(body.city || "").trim(),
      projectType: body.projectType || "WASTE_COLLECTION",
      priority: body.priority || "MEDIUM",
      status: body.status || "PLANNING",
      startDate: body.startDate ? new Date(String(body.startDate)) : undefined,
      endDate: body.endDate ? new Date(String(body.endDate)) : undefined,
      budget:
        body.budget === "" || body.budget == null
          ? undefined
          : Number(body.budget),
      spent:
        body.spent === "" || body.spent == null ? 0 : Number(body.spent),
      currency: String(body.currency || "PKR"),
      contractValue:
        body.contractValue === "" || body.contractValue == null
          ? undefined
          : Number(body.contractValue),
      managerId,
      memberIds: Array.isArray(body.memberIds) ? body.memberIds : [],
      linkedTenderNo: String(body.linkedTenderNo || "").trim(),
      notes: String(body.notes || "").trim(),
      createdBy: session.user.id,
    });

    return NextResponse.json(
      { project: { ...project.toObject(), id: String(project._id) } },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
