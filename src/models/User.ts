import { Schema, models, model, type InferSchemaType, Types } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["ADMIN", "MARKETING", "OPERATIONS", "FINANCE", "BID_TEAM"],
      default: "BID_TEAM",
    },
    department: String,
    jobTitle: String,
    phone: String,
    managerId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    active: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
    phoneVerified: { type: Boolean, default: false },
    passwordChangedAt: Date,
    lastWelcomeSentAt: Date,

    /** Employment & payroll profile */
    employmentType: {
      type: String,
      enum: ["FULL_TIME", "PART_TIME", "CONTRACT", "DAILY_WAGE"],
      default: "FULL_TIME",
    },
    joinDate: Date,
    cnic: String,
    basicSalary: { type: Number, default: 0 },
    allowances: { type: Number, default: 0 },
    deductionsFixed: { type: Number, default: 0 },
    payCurrency: { type: String, default: "PKR" },
    bankName: String,
    bankAccountLast4: String,
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof UserSchema> & {
  _id: Types.ObjectId;
};

export const User = models.User || model("User", UserSchema);
