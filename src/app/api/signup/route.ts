import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
      department?: string;
      jobTitle?: string;
      inviteCode?: string;
    };

    if (!body.name?.trim() || !body.email?.trim() || !body.password) {
      return NextResponse.json(
        { error: "Name, email and password are required" },
        { status: 400 },
      );
    }
    if (body.password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 },
      );
    }

    const adminCount = await User.countDocuments({ role: "ADMIN" });
    const inviteOk =
      !!process.env.ADMIN_SIGNUP_CODE &&
      body.inviteCode === process.env.ADMIN_SIGNUP_CODE;

    if (adminCount > 0 && !inviteOk) {
      return NextResponse.json(
        {
          error:
            "An admin already exists. Ask an existing admin to add employees, or use a valid admin invite code.",
        },
        { status: 403 },
      );
    }

    const email = body.email.toLowerCase().trim();
    const exists = await User.findOne({ email }).lean();
    if (exists) {
      return NextResponse.json(
        { error: "Email is already registered" },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const user = await User.create({
      name: body.name.trim(),
      email,
      passwordHash,
      role: "ADMIN",
      department: body.department?.trim() || "Management",
      jobTitle: body.jobTitle?.trim() || "Administrator",
      phone: body.phone?.trim() || null,
      managerId: null,
    });

    return NextResponse.json(
      {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          jobTitle: user.jobTitle,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Signup failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  try {
    await connectDB();
    const adminCount = await User.countDocuments({ role: "ADMIN" });
    return NextResponse.json({
      adminSignupOpen: adminCount === 0 || Boolean(process.env.ADMIN_SIGNUP_CODE),
      requiresInvite: adminCount > 0,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
