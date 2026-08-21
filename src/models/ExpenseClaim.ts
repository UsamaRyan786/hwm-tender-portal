import { Schema, models, model, type InferSchemaType, Types } from "mongoose";

const ExpenseClaimSchema = new Schema(
  {
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    category: {
      type: String,
      enum: [
        "TRAVEL",
        "FUEL",
        "SITE_SUPPLIES",
        "BID_DOCUMENT",
        "MEALS",
        "COMMUNICATION",
        "UNIFORM",
        "OTHER",
      ],
      default: "OTHER",
    },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "PKR" },
    expenseDate: { type: Date, required: true },
    description: String,
    projectId: { type: Schema.Types.ObjectId, ref: "Project", default: null },
    tenderId: { type: Schema.Types.ObjectId, ref: "Tender", default: null },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "PAID"],
      default: "PENDING",
      index: true,
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: Date,
    reviewNote: String,
  },
  { timestamps: true },
);

export type ExpenseClaimDoc = InferSchemaType<typeof ExpenseClaimSchema> & {
  _id: Types.ObjectId;
};

export const ExpenseClaim =
  models.ExpenseClaim || model("ExpenseClaim", ExpenseClaimSchema);
