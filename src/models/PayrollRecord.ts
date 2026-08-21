import { Schema, models, model, type InferSchemaType, Types } from "mongoose";

const PayrollRecordSchema = new Schema(
  {
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    periodYear: { type: Number, required: true },
    periodMonth: { type: Number, required: true, min: 1, max: 12 },
    basicSalary: { type: Number, required: true, default: 0 },
    allowances: { type: Number, required: true, default: 0 },
    deductions: { type: Number, required: true, default: 0 },
    netPay: { type: Number, required: true, default: 0 },
    currency: { type: String, default: "PKR" },
    status: {
      type: String,
      enum: ["DRAFT", "APPROVED", "PAID", "CANCELLED"],
      default: "DRAFT",
    },
    notes: String,
    generatedBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    paidAt: Date,
  },
  { timestamps: true },
);

PayrollRecordSchema.index(
  { employeeId: 1, periodYear: 1, periodMonth: 1 },
  { unique: true },
);

export type PayrollRecordDoc = InferSchemaType<typeof PayrollRecordSchema> & {
  _id: Types.ObjectId;
};

export const PayrollRecord =
  models.PayrollRecord || model("PayrollRecord", PayrollRecordSchema);
