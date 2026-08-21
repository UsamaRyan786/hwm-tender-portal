import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { VerificationCode } from "@/models/VerificationCode";
import {
  generateResetToken,
  hashToken,
  otpExpiryMinutes,
  verifyOtp,
} from "@/lib/otp";

/** Step 3: verify phone OTP and issue reset token */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; code?: string };
    const email = body.email?.toLowerCase().trim();
    const code = body.code?.trim();
    if (!email || !code) {
      return NextResponse.json(
        { error: "Email and phone OTP are required" },
        { status: 400 },
      );
    }

    await connectDB();
    const user = await User.findOne({ email, active: true });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or OTP" },
        { status: 400 },
      );
    }

    const record = await VerificationCode.findOne({
      userId: user._id,
      email,
      channel: "PHONE",
      purpose: "PASSWORD_RESET",
      consumedAt: { $exists: false },
    }).sort({ createdAt: -1 });

    if (!record || record.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { error: "OTP expired. Restart password reset." },
        { status: 400 },
      );
    }

    if (record.attempts >= 5) {
      return NextResponse.json(
        { error: "Too many OTP attempts. Restart password reset." },
        { status: 429 },
      );
    }

    const valid = await verifyOtp(code, record.codeHash);
    record.attempts += 1;
    if (!valid) {
      await record.save();
      return NextResponse.json({ error: "Invalid phone OTP" }, { status: 400 });
    }

    const resetToken = generateResetToken();
    const resetExpires = otpExpiryMinutes(15);
    record.consumedAt = new Date();
    record.resetTokenHash = hashToken(resetToken);
    record.resetTokenExpiresAt = resetExpires;
    // Keep Mongo TTL from deleting the reset session early
    record.expiresAt = resetExpires;
    await record.save();

    user.phoneVerified = true;
    await user.save();

    return NextResponse.json({
      ok: true,
      step: "RESET_ALLOWED",
      resetToken,
      message: "Phone verified. You can set a new password.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
