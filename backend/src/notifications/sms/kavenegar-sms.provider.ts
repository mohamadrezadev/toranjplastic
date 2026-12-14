import { Injectable, Logger } from '@nestjs/common';
import {
  maskPhone,
  sanitizeKavenegarTextToken,
  sanitizeKavenegarToken,
  type SmsProvider,
  type SmsReceipt,
  type SmsSendPayload,
  type SmsTemplateKind,
} from './sms.types.js';

export interface KavenegarConfig {
  apiKey: string;
  baseUrl?: string;
  timeoutMs?: number;
  templates?: Partial<Record<SmsTemplateKind, string>>;
}

const DEFAULT_BASE_URL = 'https://api.kavenegar.com/v1';
const DEFAULT_TIMEOUT_MS = 8_000;

export const DEFAULT_KAVENEGAR_TEMPLATES: Record<SmsTemplateKind, string> = {
  PASSWORD_RESET_OTP: 'otp',
  INQUIRY_CREATED_CUSTOMER: 'toranj-inquiry-customer',
  INQUIRY_CREATED_ADMIN: 'toranj-inquiry-admin',
  INQUIRY_MESSAGE_CUSTOMER: 'toranj-inquiry-message',
  QUOTATION_ISSUED_CUSTOMER: 'toranj-quotation-customer',
};

function sanitizeError(message: string, apiKey: string): string {
  const redacted = apiKey ? message.split(apiKey).join('[REDACTED]') : message;
  return redacted.slice(0, 300);
}

@Injectable()
export class KavenegarSmsProvider implements SmsProvider {
  public readonly name = 'kavenegar';
  private readonly logger = new Logger(KavenegarSmsProvider.name);
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly templates: Record<SmsTemplateKind, string>;

  constructor(private readonly config: KavenegarConfig) {
    this.baseUrl = (config.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const configuredTemplates = Object.fromEntries(
      Object.entries(config.templates ?? {}).filter(([, value]) => typeof value === 'string' && value.trim().length > 0),
    ) as Partial<Record<SmsTemplateKind, string>>;
    this.templates = {
      ...DEFAULT_KAVENEGAR_TEMPLATES,
      ...configuredTemplates,
    };
  }

  private buildLookupParams(payload: SmsSendPayload): URLSearchParams {
    const templateName = this.templates[payload.template];
    const params = new URLSearchParams({
      receptor: payload.to,
      template: templateName,
    });

    switch (payload.template) {
      case 'PASSWORD_RESET_OTP':
        params.set('token', sanitizeKavenegarToken(payload.tokens.code ?? '', 16));
        if (payload.tokens.expiresInMinutes) {
          params.set('token2', sanitizeKavenegarToken(payload.tokens.expiresInMinutes, 8));
        }
        break;
      case 'INQUIRY_CREATED_CUSTOMER':
        params.set(
          'token',
          sanitizeKavenegarToken(payload.tokens.trackingNumber || payload.tokens.inquiryId || '', 32),
        );
        break;
      case 'INQUIRY_CREATED_ADMIN':
        params.set(
          'token',
          sanitizeKavenegarToken(payload.tokens.trackingNumber || payload.tokens.inquiryId || '', 32),
        );
        params.set('token2', sanitizeKavenegarToken(payload.tokens.type || 'INQUIRY', 24));
        params.set('token10', sanitizeKavenegarTextToken(payload.tokens.customer || 'کاربر', 4, 40));
        break;
      case 'INQUIRY_MESSAGE_CUSTOMER':
        params.set(
          'token',
          sanitizeKavenegarToken(payload.tokens.trackingNumber || payload.tokens.inquiryId || '', 32),
        );
        break;
      case 'QUOTATION_ISSUED_CUSTOMER':
        params.set(
          'token',
          sanitizeKavenegarToken(payload.tokens.quotationNumber || payload.tokens.inquiryId || '', 32),
        );
        if (payload.tokens.trackingNumber || payload.tokens.inquiryId) {
          params.set(
            'token2',
            sanitizeKavenegarToken(payload.tokens.trackingNumber || payload.tokens.inquiryId || '', 32),
          );
        }
        break;
    }

    return params;
  }

  async send(payload: SmsSendPayload): Promise<SmsReceipt> {
    const endpoint = `${this.baseUrl}/${encodeURIComponent(this.config.apiKey)}/verify/lookup.json`;
    const body = this.buildLookupParams(payload);

    try {
      this.logger.log(
        `Dispatching Kavenegar SMS (${payload.template}) to ${maskPhone(payload.to)} using template ${body.get('template')}`,
      );
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          Accept: 'application/json',
        },
        body: body.toString(),
        signal: AbortSignal.timeout(this.timeoutMs),
      });

      const data = (await response.json().catch(() => null)) as {
        return?: { status?: number; message?: string };
        entries?: Array<{ messageid?: number | string }>;
      } | null;

      const returnStatus = data?.return?.status;
      if (!response.ok || (returnStatus !== undefined && returnStatus !== 200)) {
        const errorText = sanitizeError(
          data?.return?.message || `Kavenegar HTTP ${response.status}`,
          this.config.apiKey,
        );
        this.logger.warn(
          `Kavenegar SMS failed (${payload.template}) to ${maskPhone(payload.to)}: ${errorText}`,
        );
        return {
          success: false,
          provider: this.name,
          error: errorText,
        };
      }

      const firstEntry = data?.entries?.[0];
      return {
        success: true,
        provider: this.name,
        messageId: firstEntry?.messageid ? String(firstEntry.messageid) : undefined,
      };
    } catch (err: unknown) {
      const raw = err instanceof Error ? err.message : 'Unknown Kavenegar error';
      const errorText = sanitizeError(raw, this.config.apiKey);
      this.logger.error(
        `Kavenegar SMS request error (${payload.template}) to ${maskPhone(payload.to)}: ${errorText}`,
      );
      return {
        success: false,
        provider: this.name,
        error: errorText,
      };
    }
  }
}
