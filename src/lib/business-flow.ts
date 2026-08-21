/**
 * Ideal company management flow for Hygienic Waste Management.
 * Maps departments to a closed-loop waste-business operating model.
 */

export const COMPANY_FLOW_STAGES = [
  {
    id: "DISCOVER",
    label: "1. Discover",
    owner: "Marketing",
    description:
      "Sync PPRA waste/cleaning tenders, score relevance, capture hot leads.",
  },
  {
    id: "QUALIFY",
    label: "2. Qualify",
    owner: "Marketing + Admin",
    description:
      "Review fit, assign owners, mark INTERESTED, and hand off to Bid Team.",
  },
  {
    id: "BID",
    label: "3. Bid",
    owner: "Bid Team",
    description:
      "Prepare proposals, move BIDDING → SUBMITTED with documentation.",
  },
  {
    id: "FUND",
    label: "4. Fund & Control",
    owner: "Finance",
    description:
      "Approve bid fees/securities, run employee payroll, and settle expenses.",
  },
  {
    id: "DELIVER",
    label: "5. Deliver",
    owner: "Operations",
    description:
      "Convert WON tenders into projects, schedule crews, track delivery.",
  },
  {
    id: "CLOSE",
    label: "6. Close & Learn",
    owner: "Admin",
    description:
      "Complete projects, release securities, archive outcomes, improve keywords.",
  },
] as const;

export const EMPLOYMENT_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "DAILY_WAGE",
] as const;

export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  DAILY_WAGE: "Daily wage",
};

export const BID_FEE_STATUSES = [
  "NOT_REQUIRED",
  "PENDING",
  "PAID",
  "WAIVED",
] as const;

export const BID_SECURITY_STATUSES = [
  "NOT_REQUIRED",
  "PENDING",
  "SUBMITTED",
  "RELEASED",
  "FORFEITED",
] as const;

export const PAYROLL_STATUSES = [
  "DRAFT",
  "APPROVED",
  "PAID",
  "CANCELLED",
] as const;

export const EXPENSE_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "PAID",
] as const;

export const EXPENSE_CATEGORIES = [
  "TRAVEL",
  "FUEL",
  "SITE_SUPPLIES",
  "BID_DOCUMENT",
  "MEALS",
  "COMMUNICATION",
  "UNIFORM",
  "OTHER",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  TRAVEL: "Travel",
  FUEL: "Fuel / vehicle",
  SITE_SUPPLIES: "Site supplies",
  BID_DOCUMENT: "Bid documents",
  MEALS: "Meals",
  COMMUNICATION: "Communication",
  UNIFORM: "Uniform / PPE",
  OTHER: "Other",
};

export function monthlyGross(input: {
  basicSalary?: number | null;
  allowances?: number | null;
}) {
  return Number(input.basicSalary || 0) + Number(input.allowances || 0);
}

export function monthlyNet(input: {
  basicSalary?: number | null;
  allowances?: number | null;
  deductionsFixed?: number | null;
}) {
  return Math.max(
    0,
    monthlyGross(input) - Number(input.deductionsFixed || 0),
  );
}
