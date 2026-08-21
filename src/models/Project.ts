import { Schema, models, model, type InferSchemaType, Types } from "mongoose";

const UpdateSchema = new Schema(
  {
    body: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    userName: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const ProjectSchema = new Schema(
  {
    name: { type: String, required: true },
    projectCode: String,
    description: String,
    scope: String,
    client: String,
    clientContact: String,
    clientEmail: String,
    clientPhone: String,
    location: String,
    city: String,
    projectType: {
      type: String,
      enum: [
        "WASTE_COLLECTION",
        "CLEANING",
        "RECYCLING",
        "DUMPSTER",
        "JANITORIAL",
        "CONSULTANCY",
        "OTHER",
      ],
      default: "WASTE_COLLECTION",
    },
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
      default: "MEDIUM",
    },
    status: {
      type: String,
      enum: ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "CANCELLED"],
      default: "PLANNING",
    },
    startDate: Date,
    endDate: Date,
    budget: Number,
    spent: { type: Number, default: 0 },
    currency: { type: String, default: "PKR" },
    contractValue: Number,
    managerId: { type: Schema.Types.ObjectId, ref: "User" },
    memberIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
    linkedTenderId: { type: Schema.Types.ObjectId, ref: "Tender" },
    linkedTenderNo: String,
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    notes: String,
    updates: [UpdateSchema],
  },
  { timestamps: true },
);

export type ProjectDoc = InferSchemaType<typeof ProjectSchema> & {
  _id: Types.ObjectId;
};

export const Project = models.Project || model("Project", ProjectSchema);
