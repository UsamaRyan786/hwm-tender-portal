import { Schema, models, model, type InferSchemaType, Types } from "mongoose";

const SyncLogSchema = new Schema(
  {
    startedAt: { type: Date, default: Date.now },
    finishedAt: Date,
    keywords: String,
    fetchedCount: { type: Number, default: 0 },
    upserted: { type: Number, default: 0 },
    success: { type: Boolean, default: false },
    message: String,
  },
  { timestamps: false },
);

export type SyncLogDoc = InferSchemaType<typeof SyncLogSchema> & {
  _id: Types.ObjectId;
};

export const SyncLog = models.SyncLog || model("SyncLog", SyncLogSchema);
