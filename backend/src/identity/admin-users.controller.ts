import { Controller, Get, Header, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { CapabilityGuard, CsrfGuard } from './auth.guard.js';
import { CAPABILITIES, RequireCapability } from './capabilities.js';
import { AdminUsersQueryDto } from './dto/password-reset.dto.js';
import { StaffIdParamDto } from './dto/staff.dto.js';
import { IdentityService } from './identity.service.js';
import type { AuthenticatedRequest } from './identity.types.js';

@Controller('admin/users')
@RequireCapability(CAPABILITIES.STAFF_MANAGEMENT)
@UseGuards(CapabilityGuard)
export class AdminUsersController {
  constructor(private readonly identity: IdentityService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  list(@Query() query: AdminUsersQueryDto) {
    return this.identity.listAdminUsers(query);
  }

  @Post(':id/password-reset-link')
  @Header('Cache-Control', 'no-store')
  @UseGuards(CsrfGuard)
  createPasswordResetLink(@Param() { id }: StaffIdParamDto, @Req() request: AuthenticatedRequest) {
    return this.identity.createAdminPasswordResetLink(id, request.auth!.account.id);
  }
}
