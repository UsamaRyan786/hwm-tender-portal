import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { PayrollRecord } from "@/models/PayrollRecord";
import { canManageFinance } from "@/lib/roles";
import { monthlyGross, monthlyNet } from "@/lib/business-flow";

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user || !canManageFinance(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const year = Number(searchParams.get("year") || new Date().getFullYear());
    const month = Number(searchParams.get("month") || new Date().getMonth() + 1);

    const records = await PayrollRecord.find({
      periodYear: year,
      periodMonth: month,
    })
      .populate("employeeId", "name email role department jobTitle")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      year,
      month,
      records: records.map((r) => ({
        id: String(r._id),
        employee:
          r.employeeId && typeof r.employeeId === "object"
            ? {
                id: String((r.employeeId as { _id: unknown })._id),
                name: (r.employeeId as { name?: string }).name,
                email: (r.employeeId as { email?: string }).email,
                role: (r.employeeId as { role?: string }).role,
                department: (r.employeeId as { department?: string }).department,
              }
            : null,
        periodYear: r.periodYear,
        periodMonth: r.periodMonth,
        basicSalary: r.basicSalary,
        allowances: r.allowances,
        deductions: r.deductions,
        netPay: r.netPay,
        currency: r.currency,
        status: r.status,
        notes: r.notes,
        paidAt: r.paidAt,
      })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Generate draft payroll for all active employees for a month */
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user || !canManageFinance(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = (await request.json()) as {
      year?: number;
      month?: number;
    };
    const year = body.year || new Date().getFullYear();
    const month = body.month || new Date().getMonth() + 1;

    const employees = await User.find({ active: true }).lean();
    let created = 0;
    let skipped = 0;

    for (const emp of employees) {
      const existing = await PayrollRecord.findOne({
        employeeId: emp._id,
        periodYear: year,
        periodMonth: month,
      }).lean();
      if (existing) {
        skipped += 1;
        continue;
      }

      const basic = Number(emp.basicSalary || 0);
      const allowances = Number(emp.allowances || 0);
      const deductions = Number(emp.deductionsFixed || 0);
      await PayrollRecord.create({
        employeeId: emp._id,
        periodYear: year,
        periodMonth: month,
        basicSalary: basic,
        allowances,
        deductions,
        netPay: monthlyNet({
          basicSalary: basic,
          allowances,
          deductionsFixed: deductions,
        }),
        currency: emp.payCurrency || "PKR",
        status: "DRAFT",
        generatedBy: session.user.id,
        notes: `Auto-generated from salary profile (gross ${monthlyGross({
          basicSalary: basic,
          allowances,
        })})`,
      });
      created += 1;
    }

    return NextResponse.json({ ok: true, year, month, created, skipped });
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
      payrollId?: string;
      status?: "DRAFT" | "APPROVED" | "PAID" | "CANCELLED";
      notes?: string;
    };

    if (!body.payrollId || !body.status) {
      return NextResponse.json(
        { error: "payrollId and status are required" },
        { status: 400 },
      );
    }

    const record = await PayrollRecord.findById(body.payrollId);
    if (!record) {
      return NextResponse.json({ error: "Payroll record not found" }, { status: 404 });
    }

    record.status = body.status;
    if (body.notes !== undefined) record.notes = body.notes;
    if (body.status === "APPROVED" || body.status === "PAID") {
      record.approvedBy = session.user.id as never;
    }
    if (body.status === "PAID") record.paidAt = new Date();
    await record.save();

    return NextResponse.json({ ok: true, id: String(record._id), status: record.status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
