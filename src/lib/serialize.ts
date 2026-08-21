import { Types } from "mongoose";

/** Convert mongoose docs to plain JSON-safe objects with `id` instead of `_id` */
export function serialize<T>(value: T): T {
  return JSON.parse(
    JSON.stringify(value, (_key, v) => {
      if (v instanceof Types.ObjectId) return v.toString();
      if (v instanceof Date) return v.toISOString();
      if (v && typeof v === "object" && v._bsontype === "ObjectId") {
        return String(v);
      }
      return v;
    }),
  );
}

export function withId<T extends { _id?: unknown }>(doc: T) {
  const plain = serialize(doc) as T & { id?: string; _id?: string };
  const id = plain.id || plain._id;
  return { ...plain, id: String(id) };
}
