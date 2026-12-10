import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export enum UserRoleDto {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
  SALES = 'SALES',
  OPERATOR = 'OPERATOR',
}

export enum UserStatusMutationDto {
  ACTIVE = 'ACTIVE',
  DISABLED = 'DISABLED',
}

export enum UserStatusFilterDto {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  DISABLED = 'DISABLED',
}

export class AdminUsersListQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  q?: string;

  @IsOptional()
  @IsEnum(UserRoleDto)
  role?: UserRoleDto;

  @IsOptional()
  @IsEnum(UserStatusFilterDto)
  status?: UserStatusFilterDto;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 20;
}

export class AdminUserIdParamDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  id: string;
}

export class UpdateUserRoleDto {
  @IsEnum(UserRoleDto)
  role: UserRoleDto;

  @IsInt()
  @Min(0)
  expectedVersion: number;
}

export class UpdateUserStatusDto {
  @IsEnum(UserStatusMutationDto)
  status: UserStatusMutationDto;

  @IsInt()
  @Min(0)
  expectedVersion: number;
}
