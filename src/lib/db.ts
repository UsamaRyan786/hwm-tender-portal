import mongoose from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/hwm_tender_portal";

type GlobalMongo = typeof globalThis & {
  __mongooseConn?: Promise<typeof mongoose>;
};

export async function connectDB() {
  const g = globalThis as GlobalMongo;
  if (mongoose.connection.readyState === 1) return mongoose;

  if (!g.__mongooseConn) {
    g.__mongooseConn = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
    });
  }
  await g.__mongooseConn;
  return mongoose;
}
