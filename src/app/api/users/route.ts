import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { canManageUsers, ROLES, ROLE_LABELS } from "@/lib/roles";
import { EMPLOYEE_ROLES } from "@/lib/hierarchy";
import { sendWelcomeEmployeeEmail } from "@/lib/notify";
import type { Role } from "@/lib/roles";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || !canManageUsers(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const users = await User.find()
      .sort({ role: 1, name: 1 })
      .populate("managerId", "name role")
      .lean();

    return NextResponse.json({
      users: users.map((u) => ({
        id: String(u._id),
        name: u.name,
        email: u.email,
        role: u.role,
        department: u.department,
        jobTitle: u.jobTitle,
        phone: u.phone,
        managerId: u.managerId
          ? String(
              (u.managerId as { _id?: unknown })._id || u.managerId,
            )
          : null,
        active: u.active,
        mustChangePassword: Boolean(u.mustChangePassword),
        createdAt: u.createdAt,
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
    if (!session?.user || !canManageUsers(session.user.role)) {
      return NextResponse.json(
        { error: "Only Admin can add employees" },
        { status: 401 },
      );
    }

    await connectDB();
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
      department?: string;
      jobTitle?: string;
      phone?: string;
      managerId?: string | null;
      employmentType?: string;
      basicSalary?: number;
      allowances?: number;
      deductionsFixed?: number;
    };

    if (
      !body.name ||
      !body.email ||
      !body.password ||
      !body.role ||
      !body.phone?.trim()
    ) {
      return NextResponse.json(
        { error: "Name, email, phone, password and role are required" },
        { status: 400 },
      );
    }

    if (body.password.length < 6) {
      return NextResponse.json(
        { error: "Temporary password must be at least 6 characters" },
        { status: 400 },
      );
    }

    if (!ROLES.includes(body.role as (typeof ROLES)[number])) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    if (
      body.role !== "ADMIN" &&
      !EMPLOYEE_ROLES.includes(body.role as (typeof EMPLOYEE_ROLES)[number])
    ) {
      return NextResponse.json({ error: "Invalid employee role" }, { status: 400 });
    }

    const managerId = body.managerId || session.user.id;
    const manager = await User.findById(managerId).lean();
    if (!manager || !manager.active) {
      return NextResponse.json({ error: "Manager not found" }, { status: 400 });
    }

    const email = body.email.toLowerCase().trim();
    const exists = await User.findOne({ email }).lean();
    if (exists) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    const temporaryPassword = body.password;
    const passwordHash = await bcrypt.hash(temporaryPassword, 10);
    const user = await User.create({
      name: body.name.trim(),
      email,
      passwordHash,
      role: body.role,
      department: body.department?.trim() || null,
      jobTitle: body.jobTitle?.trim() || null,
      phone: body.phone.trim(),
      managerId,
      mustChangePassword: true,
      emailVerified: false,
      phoneVerified: false,
      employmentType: body.employmentType || "FULL_TIME",
      joinDate: new Date(),
      basicSalary: Number(body.basicSalary || 0),
      allowances: Number(body.allowances || 0),
      deductionsFixed: Number(body.deductionsFixed || 0),
      payCurrency: "PKR",
    });

    let notification:
      | { delivered: boolean; mode: string }
      | { error: string } = { delivered: false, mode: "none" };
    try {
      notification = await sendWelcomeEmployeeEmail({
        name: user.name,
        email: user.email,
        temporaryPassword,
        role: ROLE_LABELS[user.role as Role] || user.role,
      });
      await User.findByIdAndUpdate(user._id, { lastWelcomeSentAt: new Date() });
    } catch (err) {
      notification = {
        error: err instanceof Error ? err.message : "Notification failed",
      };
    }

    return NextResponse.json(
      {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          jobTitle: user.jobTitle,
          phone: user.phone,
          managerId: String(user.managerId),
          active: user.active,
          mustChangePassword: true,
        },
        notification,
        message:
          "Employee created. A login link and temporary password were sent to their email (or logged in server console if SMTP is not configured).",
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
