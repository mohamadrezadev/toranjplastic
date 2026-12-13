import { Global, Module } from '@nestjs/common';
import { IdentityModule } from '../identity/identity.module.js';
import { AdminNotificationsController } from './admin-notifications.controller.js';
import { NotificationService } from './notifications.service.js';
import { SMS_PROVIDER } from './sms/sms.types.js';
import { MockSmsProvider } from './sms/mock-sms.provider.js';
import { HttpSmsProvider } from './sms/http-sms.provider.js';
import { KavenegarSmsProvider } from './sms/kavenegar-sms.provider.js';

@Global()
@Module({
  imports: [IdentityModule],
  controllers: [AdminNotificationsController],
  providers: [
    {
      provide: SMS_PROVIDER,
      useFactory: () => {
        const providerName = (process.env.SMS_PROVIDER || 'mock').trim().toLowerCase();
        const kavenegarKey = process.env.KAVENEGAR_API_KEY || process.env.SMS_API_KEY;

        if (providerName === 'kavenegar' && kavenegarKey) {
          return new KavenegarSmsProvider({
            apiKey: kavenegarKey,
            baseUrl: process.env.KAVENEGAR_BASE_URL || undefined,
            templates: {
              PASSWORD_RESET_OTP:
                process.env.KAVENEGAR_TEMPLATE_RESET_OTP ||
                process.env.KAVENEGAR_TEMPLATE_LOGIN_OTP ||
                undefined,
              INQUIRY_CREATED_CUSTOMER: process.env.KAVENEGAR_TEMPLATE_INQUIRY_CUSTOMER || undefined,
              INQUIRY_CREATED_ADMIN: process.env.KAVENEGAR_TEMPLATE_INQUIRY_ADMIN || undefined,
              INQUIRY_MESSAGE_CUSTOMER: process.env.KAVENEGAR_TEMPLATE_INQUIRY_MESSAGE || undefined,
              QUOTATION_ISSUED_CUSTOMER: process.env.KAVENEGAR_TEMPLATE_QUOTATION_CUSTOMER || undefined,
            },
          });
        }

        if (kavenegarKey && providerName !== 'mock' && providerName !== 'kavenegar') {
          return new HttpSmsProvider(kavenegarKey, process.env.SMS_SENDER);
        }

        return new MockSmsProvider();
      },
    },
    NotificationService,
  ],
  exports: [NotificationService, SMS_PROVIDER],
})
export class NotificationsModule {}
