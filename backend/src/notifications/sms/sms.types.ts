export type SmsTemplateKind =
  | 'INQUIRY_CREATED_CUSTOMER'
  | 'INQUIRY_CREATED_ADMIN'
  | 'QUOTATION_ISSUED_CUSTOMER'
  | 'INQUIRY_MESSAGE_CUSTOMER'
  | 'PASSWORD_RESET_OTP';

export interface SmsSendPayload {
  to: string;
  template: SmsTemplateKind;
  tokens: Record<string, string>;
}

export interface SmsReceipt {
  success: boolean;
  provider?: string;
  messageId?: string;
  error?: string;
}

export interface SmsProvider {
  readonly name?: string;
  send(payload: SmsSendPayload): Promise<SmsReceipt>;
}

export const SMS_PROVIDER = Symbol('SMS_PROVIDER');

export function normalizeIranMobile(phone: string): string | null {
  const cleaned = phone.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('+989') && cleaned.length === 13) {
    return '0' + cleaned.slice(3);
  }
  if (cleaned.startsWith('00989') && cleaned.length === 14) {
    return '0' + cleaned.slice(4);
  }
  if (cleaned.startsWith('989') && cleaned.length === 12) {
    return '0' + cleaned.slice(2);
  }
  if (cleaned.startsWith('09') && cleaned.length === 11) {
    return cleaned;
  }
  if (cleaned.startsWith('9') && cleaned.length === 10) {
    return '0' + cleaned;
  }
  return null;
}

export function parseMobileList(raw?: string | null): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(/[,;\s]+/)) {
    const normalized = normalizeIranMobile(part.trim());
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }
  return result;
}

export function maskPhone(phone: string): string {
  if (phone.length <= 4) return '***';
  return phone.slice(0, 4) + '***' + phone.slice(-3);
}

/**
 * Kavenegar forbids whitespace inside %token, %token2, and %token3.
 */
export function sanitizeKavenegarToken(value: string, maxLength = 40): string {
  const cleaned = value.trim().replace(/\s+/g, '-');
  return cleaned.slice(0, maxLength) || '-';
}

/**
 * Kavenegar %token10 allows limited spaces (up to ~4 words).
 */
export function sanitizeKavenegarTextToken(value: string, maxWords = 4, maxLength = 40): string {
  const words = value.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean).slice(0, maxWords);
  return words.join(' ').slice(0, maxLength) || '-';
}
