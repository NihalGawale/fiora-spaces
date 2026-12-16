/**
 * Enquiry validation shared by the form (browser) and /api/enquiry (server), so the two can
 * never disagree about what counts as a valid value.
 */

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type PhoneCheck = "ok" | "empty" | "invalid";

/**
 * Phone numbers we can actually dial:
 *  - Indian numbers: 10 digits starting 6–9, optionally prefixed with 0, 91 or +91
 *  - Indian STD (landline) numbers written with the leading 0: 0 + 10 digits
 *  - International numbers must start with + and a country code, 8–15 digits in total
 * Spaces, dots, hyphens and brackets are allowed as separators; letters are not.
 */
export function checkPhone(raw: string): PhoneCheck {
  const s = raw.trim();
  if (!s) return "empty";
  if (!/^\+?[\d\s().-]+$/.test(s)) return "invalid";
  const digits = s.replace(/\D/g, "");
  if (/^(\d)\1+$/.test(digits)) return "invalid"; // 0000000000, 9999999999 …

  if (s.startsWith("+")) {
    if (digits.startsWith("91")) return /^91[6-9]\d{9}$/.test(digits) ? "ok" : "invalid";
    return /^[1-9]\d{7,14}$/.test(digits) ? "ok" : "invalid";
  }
  if (/^[6-9]\d{9}$/.test(digits)) return "ok"; // 9876543210
  if (/^91[6-9]\d{9}$/.test(digits)) return "ok"; // 919876543210
  if (/^0[1-9]\d{9}$/.test(digits)) return "ok"; // 09876543210, 07122345678
  return "invalid";
}

export const PHONE_EMPTY_MESSAGE = "Please enter a phone number we can reach you on.";
export const PHONE_INVALID_MESSAGE = "Please enter a valid phone number.";
