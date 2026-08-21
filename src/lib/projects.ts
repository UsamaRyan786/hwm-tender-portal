export const PROJECT_STATUSES = [
  "PLANNING",
  "ACTIVE",
  "ON_HOLD",
  "COMPLETED",
  "CANCELLED",
] as const;

export const PROJECT_TYPES = [
  "WASTE_COLLECTION",
  "CLEANING",
  "RECYCLING",
  "DUMPSTER",
  "JANITORIAL",
  "CONSULTANCY",
  "OTHER",
] as const;

export const PROJECT_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

export const PROJECT_TYPE_LABELS: Record<
  (typeof PROJECT_TYPES)[number],
  string
> = {
  WASTE_COLLECTION: "Waste collection",
  CLEANING: "Cleaning services",
  RECYCLING: "Recycling",
  DUMPSTER: "Dumpster rental",
  JANITORIAL: "Janitorial",
  CONSULTANCY: "Consultancy",
  OTHER: "Other",
};

export type ProjectFormValues = {
  name: string;
  projectCode: string;
  description: string;
  scope: string;
  client: string;
  clientContact: string;
  clientEmail: string;
  clientPhone: string;
  location: string;
  city: string;
  projectType: string;
  priority: string;
  status: string;
  startDate: string;
  endDate: string;
  budget: string;
  spent: string;
  currency: string;
  contractValue: string;
  managerId: string;
  memberIds: string[];
  linkedTenderNo: string;
  notes: string;
};

export const emptyProjectForm = (managerId = ""): ProjectFormValues => ({
  name: "",
  projectCode: "",
  description: "",
  scope: "",
  client: "",
  clientContact: "",
  clientEmail: "",
  clientPhone: "",
  location: "",
  city: "",
  projectType: "WASTE_COLLECTION",
  priority: "MEDIUM",
  status: "PLANNING",
  startDate: "",
  endDate: "",
  budget: "",
  spent: "",
  currency: "PKR",
  contractValue: "",
  managerId,
  memberIds: [],
  linkedTenderNo: "",
  notes: "",
});

export function canManageProjects(role?: string | null) {
  return role === "ADMIN" || role === "OPERATIONS" || role === "MARKETING";
}

export function toDateInput(value?: Date | string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function projectPayload(form: ProjectFormValues) {
  return {
    name: form.name.trim(),
    projectCode: form.projectCode.trim(),
    description: form.description.trim(),
    scope: form.scope.trim(),
    client: form.client.trim(),
    clientContact: form.clientContact.trim(),
    clientEmail: form.clientEmail.trim(),
    clientPhone: form.clientPhone.trim(),
    location: form.location.trim(),
    city: form.city.trim(),
    projectType: form.projectType,
    priority: form.priority,
    status: form.status,
    startDate: form.startDate || null,
    endDate: form.endDate || null,
    budget: form.budget === "" ? null : Number(form.budget),
    spent: form.spent === "" ? 0 : Number(form.spent),
    currency: form.currency || "PKR",
    contractValue:
      form.contractValue === "" ? null : Number(form.contractValue),
    managerId: form.managerId || null,
    memberIds: form.memberIds,
    linkedTenderNo: form.linkedTenderNo.trim(),
    notes: form.notes.trim(),
  };
}
