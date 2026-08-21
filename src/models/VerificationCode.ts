import { Schema, models, model, type InferSchemaType, Types } from "mongoose";

const VerificationCodeSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    email: { type: String, required: true, lowercase: true },
    channel: { type: String, enum: ["EMAIL", "PHONE"], required: true },
    purpose: {
      type: String,
      enum: ["PASSWORD_RESET", "PHONE_VERIFY"],
      required: true,
    },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    consumedAt: Date,
    attempts: { type: Number, default: 0 },
    /** Short-lived token issued after email+phone OTP success */
    resetTokenHash: String,
    resetTokenExpiresAt: Date,
  },
  { timestamps: true },
);

VerificationCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type VerificationCodeDoc = InferSchemaType<
  typeof VerificationCodeSchema
> & { _id: Types.ObjectId };

export const VerificationCode =
  models.VerificationCode ||
  model("VerificationCode", VerificationCodeSchema);
