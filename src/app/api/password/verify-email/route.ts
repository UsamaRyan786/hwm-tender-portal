import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { VerificationCode } from "@/models/VerificationCode";
import {
  generateOtp,
  hashOtp,
  maskPhone,
  otpExpiryMinutes,
  verifyOtp,
} from "@/lib/otp";
import { sendPhoneOtp } from "@/lib/notify";

/** Step 2: verify email code, then send phone OTP */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; code?: string };
    const email = body.email?.toLowerCase().trim();
    const code = body.code?.trim();
    if (!email || !code) {
      return NextResponse.json(
        { error: "Email and verification code are required" },
        { status: 400 },
      );
    }

    await connectDB();
    const user = await User.findOne({ email, active: true });
    if (!user || !user.phone) {
      return NextResponse.json(
        { error: "Invalid email or verification code" },
        { status: 400 },
      );
    }

    const record = await VerificationCode.findOne({
      userId: user._id,
      email,
      channel: "EMAIL",
      purpose: "PASSWORD_RESET",
      consumedAt: { $exists: false },
    }).sort({ createdAt: -1 });

    if (!record || record.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { error: "Code expired. Request a new email code." },
        { status: 400 },
      );
    }

    if (record.attempts >= 5) {
      return NextResponse.json(
        { error: "Too many attempts. Request a new email code." },
        { status: 429 },
      );
    }

    const valid = await verifyOtp(code, record.codeHash);
    record.attempts += 1;
    if (!valid) {
      await record.save();
      return NextResponse.json(
        { error: "Invalid email verification code" },
        { status: 400 },
      );
    }

    record.consumedAt = new Date();
    await record.save();
    user.emailVerified = true;
    await user.save();

    const phoneCode = generateOtp(6);
    const phoneHash = await hashOtp(phoneCode);

    await VerificationCode.deleteMany({
      userId: user._id,
      purpose: "PASSWORD_RESET",
      channel: "PHONE",
      consumedAt: { $exists: false },
    });

    await VerificationCode.create({
      userId: user._id,
      email: user.email,
      channel: "PHONE",
      purpose: "PASSWORD_RESET",
      codeHash: phoneHash,
      expiresAt: otpExpiryMinutes(10),
    });

    await sendPhoneOtp({ to: user.phone, code: phoneCode });

    return NextResponse.json({
      ok: true,
      step: "PHONE_OTP_SENT",
      phoneMasked: maskPhone(user.phone),
      message: "Email verified. Phone OTP has been sent.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
