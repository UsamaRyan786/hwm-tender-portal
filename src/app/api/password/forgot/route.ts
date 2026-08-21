import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { VerificationCode } from "@/models/VerificationCode";
import {
  generateOtp,
  hashOtp,
  maskEmail,
  maskPhone,
  otpExpiryMinutes,
} from "@/lib/otp";
import { sendEmailOtp } from "@/lib/notify";

/** Step 1: request email verification code */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = body.email?.toLowerCase().trim();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email, active: true }).lean();

    // Always return success shape to avoid email enumeration
    if (!user) {
      return NextResponse.json({
        ok: true,
        step: "EMAIL_CODE_SENT",
        message:
          "If an account exists for this email, a verification code has been sent.",
      });
    }

    if (!user.phone) {
      return NextResponse.json(
        {
          error:
            "No phone number is on file for this account. Contact your administrator.",
        },
        { status: 400 },
      );
    }

    const code = generateOtp(6);
    const codeHash = await hashOtp(code);

    await VerificationCode.deleteMany({
      userId: user._id,
      purpose: "PASSWORD_RESET",
      channel: "EMAIL",
      consumedAt: { $exists: false },
    });

    await VerificationCode.create({
      userId: user._id,
      email: user.email,
      channel: "EMAIL",
      purpose: "PASSWORD_RESET",
      codeHash,
      expiresAt: otpExpiryMinutes(10),
    });

    await sendEmailOtp({ to: user.email, name: user.name, code });

    return NextResponse.json({
      ok: true,
      step: "EMAIL_CODE_SENT",
      emailMasked: maskEmail(user.email),
      phoneMasked: maskPhone(user.phone),
      message: "Email verification code sent.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
