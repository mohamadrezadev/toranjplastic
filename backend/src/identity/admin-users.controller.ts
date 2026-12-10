import { Body, Controller, Get, Header, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AdminUsersService } from './admin-users.service.js';
import { CapabilityGuard, CsrfGuard } from './auth.guard.js';
import { CAPABILITIES, RequireCapability } from './capabilities.js';
import {
  AdminUserIdParamDto,
  AdminUsersListQueryDto,
  UpdateUserRoleDto,
  UpdateUserStatusDto,
} from './dto/admin-users.dto.js';
import { IdentityService } from './identity.service.js';
import type { AuthenticatedRequest } from './identity.types.js';

@Controller('admin/users')
@RequireCapability(CAPABILITIES.STAFF_MANAGEMENT)
@UseGuards(CapabilityGuard)
export class AdminUsersController {
  constructor(
    private readonly adminUsers: AdminUsersService,
    private readonly identity: IdentityService,
  ) {}

  private actorId(request: AuthenticatedRequest) {
    return request.auth!.account.id;
  }

  @Get()
  @Header('Cache-Control', 'no-store')
  list(@Query() query: AdminUsersListQueryDto) {
    return this.adminUsers.list(query);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  get(@Param() { id }: AdminUserIdParamDto) {
    return this.adminUsers.get(id);
  }

  @Get(':id/role-history')
  @Header('Cache-Control', 'no-store')
  roleHistory(@Param() { id }: AdminUserIdParamDto) {
    return this.adminUsers.getRoleHistory(id);
  }

  @Patch(':id/role')
  @Header('Cache-Control', 'no-store')
  @UseGuards(CsrfGuard)
  changeRole(
    @Param() { id }: AdminUserIdParamDto,
    @Body() input: UpdateUserRoleDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.adminUsers.changeRole(id, input.role, input.expectedVersion, this.actorId(request));
  }

  @Patch(':id/status')
  @Header('Cache-Control', 'no-store')
  @UseGuards(CsrfGuard)
  changeStatus(
    @Param() { id }: AdminUserIdParamDto,
    @Body() input: UpdateUserStatusDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.adminUsers.changeStatus(
      id,
      input.status,
      input.expectedVersion,
      this.actorId(request),
    );
  }

  @Post(':id/password-reset-link')
  @Header('Cache-Control', 'no-store')
  @UseGuards(CsrfGuard)
  createPasswordResetLink(
    @Param() { id }: AdminUserIdParamDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.identity.createAdminPasswordResetLink(id, this.actorId(request));
  }
}
