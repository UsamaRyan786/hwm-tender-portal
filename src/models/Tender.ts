import { Schema, models, model, type InferSchemaType, Types } from "mongoose";

const NoteSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true },
    userName: String,
    userRole: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const AssignmentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    roleHint: String,
    userName: String,
    userRole: String,
    userEmail: String,
    assignedAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const TenderSchema = new Schema(
  {
    tenderNo: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: String,
    organization: String,
    department: String,
    city: String,
    country: { type: String, default: "Pakistan" },
    sector: String,
    category: String,
    tenderType: String,
    statusPpraf: String,
    advertisedAt: String,
    closingAt: String,
    closingDate: Date,
    sourceUrl: { type: String, required: true },
    invoiceUrl: String,
    matchedKeyword: String,
    relevanceScore: { type: Number, default: 0 },
    pipelineStatus: {
      type: String,
      default: "NEW",
      enum: [
        "NEW",
        "REVIEWING",
        "INTERESTED",
        "BIDDING",
        "SUBMITTED",
        "WON",
        "LOST",
        "SKIPPED",
      ],
    },
    detailJson: String,
    detailHtmlText: String,
    documentsJson: String,
    financialInfo: String,
    importantDates: String,
    notesPublic: String,
    detailsFetchedAt: Date,
    syncedAt: { type: Date, default: Date.now },
    notes: [NoteSchema],
    assignments: [AssignmentSchema],

    /** Company finance controls for bidding */
    bidFeeAmount: { type: Number, default: 0 },
    bidSecurityAmount: { type: Number, default: 0 },
    bidFeeStatus: {
      type: String,
      enum: ["NOT_REQUIRED", "PENDING", "PAID", "WAIVED"],
      default: "NOT_REQUIRED",
    },
    bidSecurityStatus: {
      type: String,
      enum: [
        "NOT_REQUIRED",
        "PENDING",
        "SUBMITTED",
        "RELEASED",
        "FORFEITED",
      ],
      default: "NOT_REQUIRED",
    },
    financeNotes: String,
    financeReviewedAt: Date,
    financeReviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export type TenderDoc = InferSchemaType<typeof TenderSchema> & {
  _id: Types.ObjectId;
};

export const Tender = models.Tender || model("Tender", TenderSchema);
