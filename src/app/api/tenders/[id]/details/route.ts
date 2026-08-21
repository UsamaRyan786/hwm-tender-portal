import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ensureTenderDetails } from "@/lib/ppra";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { force?: boolean };

  try {
    const tender = await ensureTenderDetails(id, Boolean(body.force));
    if (!tender) {
      return NextResponse.json({ error: "Tender not found" }, { status: 404 });
    }
    return NextResponse.json({
      ok: true,
      detailJson: tender.detailJson,
      documentsJson: tender.documentsJson,
      detailsFetchedAt: tender.detailsFetchedAt,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch details";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
