import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { VerificationCode } from "@/models/VerificationCode";
import { hashToken } from "@/lib/otp";

/** Step 4: set new password using reset token from email+phone verification */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      resetToken?: string;
      newPassword?: string;
    };

    const email = body.email?.toLowerCase().trim();
    if (!email || !body.resetToken || !body.newPassword) {
      return NextResponse.json(
        { error: "Email, reset token and new password are required" },
        { status: 400 },
      );
    }
    if (body.newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters" },
        { status: 400 },
      );
    }

    await connectDB();
    const user = await User.findOne({ email, active: true });
    if (!user) {
      return NextResponse.json({ error: "Invalid reset request" }, { status: 400 });
    }

    const record = await VerificationCode.findOne({
      userId: user._id,
      email,
      channel: "PHONE",
      purpose: "PASSWORD_RESET",
      resetTokenHash: hashToken(body.resetToken),
    }).sort({ createdAt: -1 });

    if (
      !record ||
      !record.resetTokenExpiresAt ||
      record.resetTokenExpiresAt.getTime() < Date.now()
    ) {
      return NextResponse.json(
        { error: "Reset session expired. Start again." },
        { status: 400 },
      );
    }

    user.passwordHash = await bcrypt.hash(body.newPassword, 10);
    user.mustChangePassword = false;
    user.passwordChangedAt = new Date();
    await user.save();

    record.resetTokenHash = undefined;
    record.resetTokenExpiresAt = undefined;
    await record.save();

    await VerificationCode.deleteMany({
      userId: user._id,
      purpose: "PASSWORD_RESET",
    });

    return NextResponse.json({
      ok: true,
      message: "Password reset successful. You can sign in now.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
