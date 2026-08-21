export const ROLES = [
  "ADMIN",
  "MARKETING",
  "OPERATIONS",
  "FINANCE",
  "BID_TEAM",
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrator",
  MARKETING: "Marketing Manager",
  OPERATIONS: "Operations",
  FINANCE: "Finance",
  BID_TEAM: "Bid Team",
};

export const PIPELINE_STATUSES = [
  "NEW",
  "REVIEWING",
  "INTERESTED",
  "BIDDING",
  "SUBMITTED",
  "WON",
  "LOST",
  "SKIPPED",
] as const;

export type PipelineStatus = (typeof PIPELINE_STATUSES)[number];

export function canManageUsers(role?: string | null) {
  return role === "ADMIN";
}

export function canSyncTenders(role?: string | null) {
  return role === "ADMIN" || role === "MARKETING" || role === "BID_TEAM";
}

export function canAssignTenders(role?: string | null) {
  return role === "ADMIN" || role === "MARKETING";
}

export function canUpdatePipeline(role?: string | null) {
  return Boolean(role && ROLES.includes(role as Role));
}

export function canManageFinance(role?: string | null) {
  return role === "ADMIN" || role === "FINANCE";
}
