import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { canManageFinance, canManageUsers } from "@/lib/roles";
import { EMPLOYMENT_TYPES } from "@/lib/business-flow";

/** Admin/Finance: update employee compensation profile */
export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (
      !session?.user ||
      (!canManageFinance(session.user.role) && !canManageUsers(session.user.role))
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = (await request.json()) as {
      employeeId?: string;
      employmentType?: string;
      joinDate?: string | null;
      cnic?: string | null;
      basicSalary?: number;
      allowances?: number;
      deductionsFixed?: number;
      payCurrency?: string;
      bankName?: string | null;
      bankAccountLast4?: string | null;
    };

    if (!body.employeeId) {
      return NextResponse.json({ error: "employeeId is required" }, { status: 400 });
    }

    const user = await User.findById(body.employeeId);
    if (!user) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    if (
      body.employmentType &&
      EMPLOYMENT_TYPES.includes(
        body.employmentType as (typeof EMPLOYMENT_TYPES)[number],
      )
    ) {
      user.employmentType = body.employmentType;
    }
    if (body.joinDate !== undefined) {
      user.joinDate = body.joinDate ? new Date(body.joinDate) : undefined;
    }
    if (body.cnic !== undefined) user.cnic = body.cnic?.trim() || undefined;
    if (typeof body.basicSalary === "number") user.basicSalary = body.basicSalary;
    if (typeof body.allowances === "number") user.allowances = body.allowances;
    if (typeof body.deductionsFixed === "number") {
      user.deductionsFixed = body.deductionsFixed;
    }
    if (body.payCurrency) user.payCurrency = body.payCurrency;
    if (body.bankName !== undefined) {
      user.bankName = body.bankName?.trim() || undefined;
    }
    if (body.bankAccountLast4 !== undefined) {
      user.bankAccountLast4 = body.bankAccountLast4?.trim() || undefined;
    }

    await user.save();
    return NextResponse.json({
      ok: true,
      employee: {
        id: String(user._id),
        name: user.name,
        basicSalary: user.basicSalary,
        allowances: user.allowances,
        deductionsFixed: user.deductionsFixed,
        employmentType: user.employmentType,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
