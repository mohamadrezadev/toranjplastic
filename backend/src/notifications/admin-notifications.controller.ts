import { Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CapabilityGuard, CsrfGuard } from '../identity/auth.guard.js';
import { CAPABILITIES, RequireCapability } from '../identity/capabilities.js';
import { NotificationService } from './notifications.service.js';

@Controller('admin/notifications')
@RequireCapability(CAPABILITIES.INQUIRY_OPERATIONS)
@UseGuards(CapabilityGuard)
export class AdminNotificationsController {
  constructor(private readonly notifications: NotificationService) {}

  @Get()
  list(@Query('limit') limit?: string) {
    const parsed = limit ? Number.parseInt(limit, 10) : 30;
    return this.notifications.listAdminNotifications(Number.isFinite(parsed) ? parsed : 30);
  }

  @Post('read-all')
  @UseGuards(CsrfGuard)
  readAll() {
    return this.notifications.markAllNotificationsRead();
  }

  @Post(':id/read')
  @UseGuards(CsrfGuard)
  markRead(@Param('id') id: string) {
    return this.notifications.markNotificationRead(id);
  }

  @Post('deliveries/:id/retry')
  @UseGuards(CsrfGuard)
  retryDelivery(@Param('id') id: string) {
    return this.notifications.retryDelivery(id);
  }
}
