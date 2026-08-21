import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Tender } from "@/models/Tender";
import { canManageFinance } from "@/lib/roles";
import {
  BID_FEE_STATUSES,
  BID_SECURITY_STATUSES,
} from "@/lib/business-flow";

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session?.user || !canManageFinance(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = (await request.json()) as {
      tenderId?: string;
      bidFeeAmount?: number;
      bidSecurityAmount?: number;
      bidFeeStatus?: string;
      bidSecurityStatus?: string;
      financeNotes?: string;
    };

    if (!body.tenderId) {
      return NextResponse.json({ error: "tenderId is required" }, { status: 400 });
    }

    const tender = await Tender.findById(body.tenderId);
    if (!tender) {
      return NextResponse.json({ error: "Tender not found" }, { status: 404 });
    }

    if (typeof body.bidFeeAmount === "number") tender.bidFeeAmount = body.bidFeeAmount;
    if (typeof body.bidSecurityAmount === "number") {
      tender.bidSecurityAmount = body.bidSecurityAmount;
    }
    if (
      body.bidFeeStatus &&
      BID_FEE_STATUSES.includes(
        body.bidFeeStatus as (typeof BID_FEE_STATUSES)[number],
      )
    ) {
      tender.bidFeeStatus = body.bidFeeStatus;
    }
    if (
      body.bidSecurityStatus &&
      BID_SECURITY_STATUSES.includes(
        body.bidSecurityStatus as (typeof BID_SECURITY_STATUSES)[number],
      )
    ) {
      tender.bidSecurityStatus = body.bidSecurityStatus;
    }
    if (body.financeNotes !== undefined) {
      tender.financeNotes = body.financeNotes;
    }
    tender.financeReviewedAt = new Date();
    tender.financeReviewedBy = session.user.id as never;
    await tender.save();

    return NextResponse.json({
      ok: true,
      tender: {
        id: String(tender._id),
        bidFeeAmount: tender.bidFeeAmount,
        bidSecurityAmount: tender.bidSecurityAmount,
        bidFeeStatus: tender.bidFeeStatus,
        bidSecurityStatus: tender.bidSecurityStatus,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
