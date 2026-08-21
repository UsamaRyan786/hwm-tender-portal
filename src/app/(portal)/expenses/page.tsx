import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ExpenseClaim } from "@/models/ExpenseClaim";
import { Topbar } from "@/components/Topbar";
import { ExpenseClaimForm } from "./ExpenseClaimForm";

export default async function ExpensesPage() {
  const session = await auth();
  await connectDB();
  const claims = await ExpenseClaim.find({ employeeId: session!.user.id })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div>
      <Topbar
        title="My expenses"
        subtitle="Submit work expenses (fuel, travel, site supplies). Finance reviews and pays approved claims."
      />
      <ExpenseClaimForm
        initialClaims={claims.map((c) => ({
          id: String(c._id),
          title: c.title,
          category: c.category,
          amount: c.amount,
          currency: c.currency || "PKR",
          expenseDate: c.expenseDate
            ? new Date(c.expenseDate).toISOString()
            : "",
          description: c.description || null,
          status: c.status,
          reviewNote: c.reviewNote || null,
        }))}
      />
    </div>
  );
}
