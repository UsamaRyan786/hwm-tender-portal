import nodemailer from "nodemailer";

const APP_URL =
  process.env.AUTH_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";

export function appUrl(path = "/") {
  return `${APP_URL.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

function smtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS,
  );
}

function twilioConfigured() {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM_NUMBER,
  );
}

async function getMailer() {
  if (!smtpConfigured()) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
  text: string;
}) {
  const from =
    process.env.SMTP_FROM ||
    process.env.SMTP_USER ||
    "noreply@hygienicwastemanagement.com";

  const transporter = await getMailer();
  if (!transporter) {
    console.log("\n========== DEV EMAIL (SMTP not configured) ==========");
    console.log(`To: ${options.to}`);
    console.log(`Subject: ${options.subject}`);
    console.log(options.text);
    console.log("=====================================================\n");
    return { delivered: false, mode: "console" as const };
  }

  await transporter.sendMail({
    from: `Hygienic Waste Management <${from}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });
  return { delivered: true, mode: "smtp" as const };
}

export async function sendSms(options: { to: string; body: string }) {
  if (!twilioConfigured()) {
    console.log("\n========== DEV SMS (Twilio not configured) ==========");
    console.log(`To: ${options.to}`);
    console.log(options.body);
    console.log("====================================================\n");
    return { delivered: false, mode: "console" as const };
  }

  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const token = process.env.TWILIO_AUTH_TOKEN!;
  const from = process.env.TWILIO_FROM_NUMBER!;
  const auth = Buffer.from(`${sid}:${token}`).toString("base64");

  const res = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        To: options.to,
        From: from,
        Body: options.body,
      }),
    },
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`SMS failed: ${err}`);
  }
  return { delivered: true, mode: "twilio" as const };
}

export async function sendWelcomeEmployeeEmail(input: {
  name: string;
  email: string;
  temporaryPassword: string;
  role: string;
}) {
  const loginLink = appUrl("/login");
  const subject = "Your Hygienic Waste Management portal account";
  const text = [
    `Hello ${input.name},`,
    ``,
    `An account has been created for you on the Hygienic Waste Management Tender Portal.`,
    ``,
    `Login link: ${loginLink}`,
    `Email: ${input.email}`,
    `Temporary password: ${input.temporaryPassword}`,
    `Role: ${input.role}`,
    ``,
    `For security, you must change this temporary password to a permanent one after your first login.`,
    ``,
    `— Hygienic Waste Management`,
  ].join("\n");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#101A30">
      <h2 style="color:#3A9E1E">Welcome to Hygienic Waste Management</h2>
      <p>Hello <strong>${input.name}</strong>,</p>
      <p>Your portal account has been created.</p>
      <p><a href="${loginLink}" style="display:inline-block;background:#3A9E1E;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:600">Open login page</a></p>
      <p><strong>Email:</strong> ${input.email}<br/>
      <strong>Temporary password:</strong> ${input.temporaryPassword}<br/>
      <strong>Role:</strong> ${input.role}</p>
      <p style="color:#5b6b7c">You must change this temporary password to a permanent one after your first login.</p>
      <p style="font-size:12px;color:#5b6b7c">Login link: ${loginLink}</p>
    </div>
  `;

  return sendEmail({ to: input.email, subject, html, text });
}

export async function sendEmailOtp(input: {
  to: string;
  name: string;
  code: string;
}) {
  const subject = "Password reset email verification code";
  const text = `Hello ${input.name},\n\nYour email verification code is: ${input.code}\nIt expires in 10 minutes.\n\n— Hygienic Waste Management`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#101A30">
      <h2 style="color:#3A9E1E">Email verification code</h2>
      <p>Hello <strong>${input.name}</strong>,</p>
      <p>Use this code to continue password reset:</p>
      <p style="font-size:28px;letter-spacing:6px;font-weight:700;color:#0E1D40">${input.code}</p>
      <p style="color:#5b6b7c">Expires in 10 minutes.</p>
    </div>
  `;
  return sendEmail({ to: input.to, subject, html, text });
}

export async function sendPhoneOtp(input: { to: string; code: string }) {
  return sendSms({
    to: input.to,
    body: `HWM Portal OTP: ${input.code}. Valid for 10 minutes. Do not share this code.`,
  });
}
