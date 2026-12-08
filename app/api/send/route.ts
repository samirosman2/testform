import { NextResponse } from "next/server";
import { Resend } from "resend";

type SendRequest = {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function POST(request: Request) {
  let body: SendRequest;

  try {
    body = (await request.json()) as SendRequest;
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const subject =
    typeof body.subject === "string" ? body.subject.trim() : "";
  const message =
    typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !email || !subject || !message) {
    return NextResponse.json(
      {
        success: false,
        error: "Name, email, subject, and message are required.",
      },
      { status: 400 },
    );
  }

  if (!emailPattern.test(email)) {
    return NextResponse.json(
      { success: false, error: "Enter a valid email address." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        success: false,
        error: "Email service is not configured. RESEND_API_KEY is missing.",
      },
      { status: 500 },
    );
  }

  const timestamp = new Date().toISOString();
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replaceAll("\n", "<br>");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 640px; color: #1e293b;">
      <h1 style="font-size: 22px; margin-bottom: 20px;">Contact form test</h1>
      <table style="border-collapse: collapse; width: 100%;">
        <tr><td style="padding: 8px 12px; border: 1px solid #e2e8f0; font-weight: bold; width: 120px;">Name</td><td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${safeName}</td></tr>
        <tr><td style="padding: 8px 12px; border: 1px solid #e2e8f0; font-weight: bold;">Email</td><td style="padding: 8px 12px; border: 1px solid #e2e8f0;"><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
        <tr><td style="padding: 8px 12px; border: 1px solid #e2e8f0; font-weight: bold;">Subject</td><td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${safeSubject}</td></tr>
        <tr><td style="padding: 8px 12px; border: 1px solid #e2e8f0; font-weight: bold;">Message</td><td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${safeMessage}</td></tr>
        <tr><td style="padding: 8px 12px; border: 1px solid #e2e8f0; font-weight: bold;">Timestamp</td><td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${timestamp}</td></tr>
      </table>
    </div>
  `;

  const text = [
    "Contact form test",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    "",
    "Message:",
    message,
    "",
    `Timestamp: ${timestamp}`,
  ].join("\n");

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
      to: process.env.RESEND_TO_EMAIL || "delivered@resend.dev",
      subject: `Test form: ${subject}`,
      replyTo: email,
      html,
      text,
    });

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message || "Resend rejected the email.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, id: data?.id });
  } catch (caughtError) {
    const message =
      caughtError instanceof Error
        ? caughtError.message
        : "An unexpected email delivery error occurred.";

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
