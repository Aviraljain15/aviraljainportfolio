export const INQUIRY_TOPICS = [
  "ML / AI Internship",
  "NLP Research",
  "Multimodal Engineering",
  "General Connect",
] as const;

export type InquiryTopic = (typeof INQUIRY_TOPICS)[number];

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  organizationMax: 120,
  messageMin: 10,
  messageMax: 4000,
  maxPayloadBytes: 16 * 1024,
} as const;

export interface ContactInput {
  name: string;
  email: string;
  organization?: string;
  topic: string;
  message: string;
  /** Honeypot field — must remain empty for human submissions. */
  website?: string;
}

export interface ValidatedContactData {
  name: string;
  email: string;
  organization: string;
  topic: InquiryTopic;
  message: string;
}

export type ContactFieldErrorKey =
  | "name"
  | "email"
  | "organization"
  | "topic"
  | "message";

export type ContactValidationErrors = Partial<
  Record<ContactFieldErrorKey, string>
>;

export type ContactValidationResult =
  | { ok: true; isSpam: true }
  | { ok: true; isSpam: false; data: ValidatedContactData }
  | { ok: false; errors: ContactValidationErrors; message: string };

const EMAIL_REGEX =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

function stripUnsafeControlChars(value: string, allowNewlines: boolean): string {
  const pattern = allowNewlines
    ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
    : /[\u0000-\u001F\u007F]/g;
  return value.replace(pattern, "");
}

export function stripHeaderBreaks(value: string): string {
  return stripUnsafeControlChars(value, false).replace(/\s+/g, " ").trim();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function asTrimmedString(value: unknown, allowNewlines = false): string {
  if (typeof value !== "string") return "";
  const normalized = allowNewlines
    ? value.replace(/\r\n?/g, "\n")
    : value;
  return stripUnsafeControlChars(normalized, allowNewlines).trim();
}

export function validateContactPayload(raw: unknown): ContactValidationResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ok: false,
      errors: { message: "Invalid request payload." },
      message: "Please submit a valid contact message.",
    };
  }

  const record = raw as Record<string, unknown>;

  // Honeypot check: bots commonly fill hidden "website" fields
  const honeypot = asTrimmedString(record.website);
  if (honeypot.length > 0) {
    return { ok: true, isSpam: true };
  }

  const errors: ContactValidationErrors = {};

  const name = stripHeaderBreaks(asTrimmedString(record.name));
  if (!name) {
    errors.name = "Please enter your name.";
  } else if (name.length < CONTACT_LIMITS.nameMin) {
    errors.name = `Name must be at least ${CONTACT_LIMITS.nameMin} characters.`;
  } else if (name.length > CONTACT_LIMITS.nameMax) {
    errors.name = `Name must be ${CONTACT_LIMITS.nameMax} characters or fewer.`;
  }

  const email = asTrimmedString(record.email).toLowerCase();
  if (!email) {
    errors.email = "Please enter your email address so I can reply.";
  } else if (
    email.length > CONTACT_LIMITS.emailMax ||
    /[\r\n\s]/.test(email) ||
    !EMAIL_REGEX.test(email)
  ) {
    errors.email = "Please enter a valid email address.";
  }

  const organization = stripHeaderBreaks(asTrimmedString(record.organization));
  if (organization.length > CONTACT_LIMITS.organizationMax) {
    errors.organization = `Organization must be ${CONTACT_LIMITS.organizationMax} characters or fewer.`;
  }

  const rawTopic = asTrimmedString(record.topic);
  const validTopic = INQUIRY_TOPICS.find((item) => item === rawTopic);
  if (!validTopic) {
    errors.topic = "Please select a valid inquiry topic.";
  }

  const message = asTrimmedString(record.message, true);
  const nonWhitespaceLen = message.replace(/\s+/g, "").length;
  if (!message || nonWhitespaceLen === 0) {
    errors.message = "Please enter a message before dispatching.";
  } else if (message.length < CONTACT_LIMITS.messageMin) {
    errors.message = `Message must be at least ${CONTACT_LIMITS.messageMin} characters.`;
  } else if (message.length > CONTACT_LIMITS.messageMax) {
    errors.message = `Message must be ${CONTACT_LIMITS.messageMax} characters or fewer.`;
  }

  const errorKeys = Object.keys(errors) as ContactFieldErrorKey[];
  if (errorKeys.length > 0 || !validTopic) {
    return {
      ok: false,
      errors,
      message:
        errors[errorKeys[0]] ??
        "Please check the highlighted fields and try again.",
    };
  }

  return {
    ok: true,
    isSpam: false,
    data: {
      name,
      email,
      organization,
      topic: validTopic,
      message,
    },
  };
}

export function formatSubmissionTimestamp(date: Date): string {
  const utc = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: "UTC",
  }).format(date);

  return `${utc} UTC`;
}

export function buildContactEmailText(
  data: ValidatedContactData,
  timestampLabel: string
): string {
  return [
    `New Portfolio Inquiry — ${data.topic}`,
    "----------------------------------------",
    `From:         ${data.name} <${data.email}>`,
    `Organization: ${data.organization || "Not specified"}`,
    `Topic:        ${data.topic}`,
    `Submitted:    ${timestampLabel}`,
    "",
    "Message:",
    data.message,
    "",
    "----------------------------------------",
    "Sent via portfolio contact terminal.",
    "Reply directly to this email to respond to the sender.",
  ].join("\n");
}

export function buildContactEmailHtml(
  data: ValidatedContactData,
  timestampLabel: string
): string {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safeOrg = escapeHtml(data.organization || "Not specified");
  const safeTopic = escapeHtml(data.topic);
  const safeTimestamp = escapeHtml(timestampLabel);
  const safeMessage = escapeHtml(data.message).replace(/\n/g, "<br />");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Portfolio Inquiry — ${safeTopic}</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#141413;color:#f2efe9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Arial,sans-serif;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px;margin:0 auto;background-color:#1d1d1b;border:1px solid #2c2b28;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:20px 24px;border-bottom:1px solid #2c2b28;background-color:#191917;">
          <div style="font-family:'JetBrains Mono',Consolas,monospace;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#e06d53;">
            $ incoming_message // portfolio terminal
          </div>
          <h1 style="margin:8px 0 0;font-size:20px;line-height:1.3;font-weight:700;color:#f2efe9;">
            ${safeTopic}
          </h1>
        </td>
      </tr>
      <tr>
        <td style="padding:20px 24px 8px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
            <tr>
              <td style="padding:6px 0;width:128px;font-family:'JetBrains Mono',Consolas,monospace;font-size:11px;color:#757168;vertical-align:top;">
                SENDER
              </td>
              <td style="padding:6px 0;font-size:14px;color:#f2efe9;font-weight:600;">
                ${safeName}
              </td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-family:'JetBrains Mono',Consolas,monospace;font-size:11px;color:#757168;vertical-align:top;">
                REPLY-TO
              </td>
              <td style="padding:6px 0;font-size:14px;">
                <a href="mailto:${safeEmail}" style="color:#52a890;text-decoration:none;">${safeEmail}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-family:'JetBrains Mono',Consolas,monospace;font-size:11px;color:#757168;vertical-align:top;">
                ORGANIZATION
              </td>
              <td style="padding:6px 0;font-size:14px;color:#d6d2c9;">
                ${safeOrg}
              </td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-family:'JetBrains Mono',Consolas,monospace;font-size:11px;color:#757168;vertical-align:top;">
                TIMESTAMP
              </td>
              <td style="padding:6px 0;font-family:'JetBrains Mono',Consolas,monospace;font-size:12px;color:#9e9a90;">
                ${safeTimestamp}
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:12px 24px 24px;">
          <div style="font-family:'JetBrains Mono',Consolas,monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#757168;margin-bottom:8px;">
            PAYLOAD
          </div>
          <div style="background-color:#141413;border:1px solid #2c2b28;border-radius:12px;padding:16px;font-size:14px;line-height:1.65;color:#f2efe9;word-break:break-word;">
            ${safeMessage}
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;border-top:1px solid #2c2b28;background-color:#191917;font-family:'JetBrains Mono',Consolas,monospace;font-size:11px;color:#757168;">
          Reply directly to this email to respond to ${safeName}.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
