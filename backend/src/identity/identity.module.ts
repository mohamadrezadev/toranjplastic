import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller.js';
import { AdminUsersController } from './admin-users.controller.js';
import { AdminUsersService } from './admin-users.service.js';
import { AdminGuard, AuthGuard, CapabilityGuard, CsrfGuard } from './auth.guard.js';
import { IdentityController } from './identity.controller.js';
import { IdentityService } from './identity.service.js';
import { StaffController } from './staff.controller.js';
import { StaffService } from './staff.service.js';

@Module({ controllers: [IdentityController, AdminController, AdminUsersController, StaffController], providers: [IdentityService, StaffService, AdminUsersService, AuthGuard, AdminGuard, CapabilityGuard, CsrfGuard], exports: [IdentityService, StaffService, AdminUsersService, AuthGuard, AdminGuard, CapabilityGuard, CsrfGuard] })
export class IdentityModule {}
