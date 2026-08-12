import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canSyncTenders } from "@/lib/roles";
import { syncWasteTenders, WASTE_KEYWORDS } from "@/lib/ppra";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || !canSyncTenders(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      keywords?: string[];
    };
    const keywords =
      body.keywords?.filter(Boolean).length
        ? body.keywords.filter(Boolean)
        : WASTE_KEYWORDS;

    const result = await syncWasteTenders(keywords);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
