import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import {
  CONTACT_LIMITS,
  buildContactEmailHtml,
  buildContactEmailText,
  formatSubmissionTimestamp,
  stripHeaderBreaks,
  validateContactPayload,
} from "@/lib/contact";
import {
  checkRateLimit,
  extractClientIp,
  isDuplicateSubmission,
  recordSubmissionFingerprint,
  releaseRateLimitSlot,
} from "@/lib/rate-limit";

const DEFAULT_FROM_ADDRESS = "Portfolio Contact <onboarding@resend.dev>";

function jsonError(
  error: string,
  status: number,
  extra?: Record<string, unknown>,
  headers?: HeadersInit
) {
  return NextResponse.json(
    { ok: false, error, ...extra },
    { status, headers }
  );
}

export async function POST(request: Request) {
  // 1. Validate content type
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonError("Unsupported content type. Expected JSON.", 415);
  }

  // 2. Enforce payload size cap before parsing
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (
      Number.isFinite(declaredLength) &&
      declaredLength > CONTACT_LIMITS.maxPayloadBytes
    ) {
      return jsonError("Message payload is too large.", 413);
    }
  }

  let rawBodyText: string;
  try {
    rawBodyText = await request.text();
  } catch {
    return jsonError("Unable to read request body.", 400);
  }

  if (Buffer.byteLength(rawBodyText, "utf8") > CONTACT_LIMITS.maxPayloadBytes) {
    return jsonError("Message payload is too large.", 413);
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBodyText);
  } catch {
    return jsonError("Malformed JSON payload.", 400);
  }

  // 3. Validate & sanitize payload
  const validation = validateContactPayload(parsedBody);
  if (!validation.ok) {
    return jsonError(validation.message, 400, { errors: validation.errors });
  }

  // 4. Honeypot triggered — respond quietly as accepted without sending mail
  if (validation.isSpam) {
    return NextResponse.json({
      ok: true,
      message: "Message received.",
      timestamp: formatSubmissionTimestamp(new Date()),
    });
  }

  const { data } = validation;

  // 5. Duplicate submission suppression (same sender + topic + message within 60s)
  const fingerprint = createHash("sha256")
    .update(`${data.email}|${data.topic}|${data.message}`)
    .digest("hex");

  if (isDuplicateSubmission(fingerprint)) {
    return jsonError(
      "This exact message was already dispatched a moment ago. Please wait before resending.",
      409
    );
  }

  // 6. Rate limiting per client IP
  const clientIp = extractClientIp(request);
  const limit = checkRateLimit(clientIp);
  if (!limit.allowed) {
    return jsonError(
      `Too many requests. Please wait ${limit.retryAfterSeconds}s and try again.`,
      429,
      undefined,
      { "Retry-After": String(limit.retryAfterSeconds) }
    );
  }

  // 7. Read server-side email configuration
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipientEmail = process.env.CONTACT_EMAIL?.trim();
  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_ADDRESS;

  if (!apiKey || !recipientEmail) {
    releaseRateLimitSlot(clientIp);
    console.error(
      "[contact-api] Missing required environment variables: RESEND_API_KEY and/or CONTACT_EMAIL."
    );
    return jsonError(
      "Email transport is not configured yet on the server. Please reach out directly via email.",
      503
    );
  }

  // 8. Dispatch email via Resend
  const now = new Date();
  const timestampLabel = formatSubmissionTimestamp(now);
  const safeSubject = stripHeaderBreaks(
    `[Portfolio · ${data.topic}] ${data.name}${
      data.organization ? ` (${data.organization})` : ""
    }`
  ).slice(0, 180);

  const resend = new Resend(apiKey);

  try {
    const result = await resend.emails.send({
      from: fromAddress,
      to: [recipientEmail],
      replyTo: data.email,
      subject: safeSubject,
      html: buildContactEmailHtml(data, timestampLabel),
      text: buildContactEmailText(data, timestampLabel),
    });

    if (result.error || !result.data?.id) {
      releaseRateLimitSlot(clientIp);
      console.error("[contact-api] Resend rejected email:", result.error);
      return jsonError(
        "Email delivery failed. Please retry in a moment or use the direct email link.",
        502
      );
    }

    recordSubmissionFingerprint(fingerprint);

    return NextResponse.json(
      {
        ok: true,
        id: result.data.id,
        message: "Transmission confirmed.",
        timestamp: timestampLabel,
      },
      { status: 200 }
    );
  } catch (err) {
    releaseRateLimitSlot(clientIp);
    console.error("[contact-api] Unexpected error sending email:", err);
    return jsonError(
      "Email delivery encountered a server error. Please retry shortly.",
      502
    );
  }
}
