import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KavenegarSmsProvider } from './kavenegar-sms.provider.js';
import { parseMobileList, sanitizeKavenegarTextToken, sanitizeKavenegarToken } from './sms.types.js';

describe('KavenegarSmsProvider & SMS helpers', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('parses and deduplicates comma/space-separated Iranian mobile numbers', () => {
    expect(parseMobileList('09121234567, +989121234567; 09351112233 invalid')).toEqual([
      '09121234567',
      '09351112233',
    ]);
  });

  it('sanitizes Kavenegar tokens according to space rules', () => {
    expect(sanitizeKavenegarToken('TRJ AB23 CD')).toBe('TRJ-AB23-CD');
    expect(sanitizeKavenegarTextToken('علی رضایی تهرانی پلاستیک صنعتی اضافه')).toBe(
      'علی رضایی تهرانی پلاستیک',
    );
  });

  it('dispatches VerifyLookup POST with sanitized parameters for admin inquiry alert', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ return: { status: 200, message: 'تایید شد' }, entries: [{ messageid: 987654 }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const provider = new KavenegarSmsProvider({ apiKey: 'secret-api-key' });
    const receipt = await provider.send({
      to: '09121234567',
      template: 'INQUIRY_CREATED_ADMIN',
      tokens: {
        trackingNumber: 'TRJ-AB23CD',
        type: 'خدمات تزریق',
        customer: 'شرکت پلاستیک ترنج صنعتی تهران',
      },
    });

    expect(receipt).toEqual({ success: true, provider: 'kavenegar', messageId: '987654' });
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.kavenegar.com/v1/secret-api-key/verify/lookup.json');
    expect(init.method).toBe('POST');
    const body = new URLSearchParams(String(init.body));
    expect(body.get('receptor')).toBe('09121234567');
    expect(body.get('template')).toBe('toranj-inquiry-admin');
    expect(body.get('token')).toBe('TRJ-AB23CD');
    expect(body.get('token2')).toBe('خدمات-تزریق');
    expect(body.get('token10')).toBe('شرکت پلاستیک ترنج صنعتی');
  });

  it('redacts the API key when Kavenegar returns an error or network failure', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Failed calling https://api.kavenegar.com/v1/super-secret/verify/lookup.json'));

    const provider = new KavenegarSmsProvider({ apiKey: 'super-secret' });
    const receipt = await provider.send({
      to: '09121234567',
      template: 'INQUIRY_CREATED_CUSTOMER',
      tokens: { trackingNumber: 'TRJ-112233' },
    });

    expect(receipt.success).toBe(false);
    expect(receipt.error).not.toContain('super-secret');
    expect(receipt.error).toContain('[REDACTED]');
  });

  it('treats non-200 Kavenegar return.status as failure even on HTTP 200', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ return: { status: 418, message: 'اعتبار کافی نیست' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const provider = new KavenegarSmsProvider({ apiKey: 'secret-key' });
    const receipt = await provider.send({
      to: '09121234567',
      template: 'PASSWORD_RESET_OTP',
      tokens: { code: '123456', expiresInMinutes: '5' },
    });

    expect(receipt).toEqual({
      success: false,
      provider: 'kavenegar',
      error: 'اعتبار کافی نیست',
    });
  });

  it('keeps default template names when config.templates passes undefined values', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ return: { status: 200 }, entries: [{ messageid: 99 }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const provider = new KavenegarSmsProvider({
      apiKey: 'secret-key',
      templates: {
        QUOTATION_ISSUED_CUSTOMER: undefined,
      },
    });
    const receipt = await provider.send({
      to: '09121234567',
      template: 'QUOTATION_ISSUED_CUSTOMER',
      tokens: { quotationNumber: 'Q-1001', inquiryId: 'TRJ-1001' },
    });

    expect(receipt.success).toBe(true);
    const [, init] = fetchMock.mock.calls[0];
    const body = new URLSearchParams(String(init.body));
    expect(body.get('template')).toBe('toranj-quotation-customer');
    expect(body.get('token')).toBe('Q-1001');
    expect(body.get('token2')).toBe('TRJ-1001');
  });
});
