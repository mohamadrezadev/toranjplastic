import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class ForgotPasswordSmsDto {
  @IsString()
  @MinLength(10)
  @MaxLength(20)
  mobile: string;
}

export class ResetPasswordSmsDto {
  @IsString()
  @MinLength(10)
  @MaxLength(20)
  mobile: string;

  @IsString()
  @Matches(/^\d{6}$/, { message: 'کد تایید باید ۶ رقم باشد.' })
  otp: string;

  @IsString()
  @MinLength(10, { message: 'رمز عبور جدید باید حداقل ۱۰ کاراکتر باشد.' })
  @MaxLength(128)
  newPassword: string;
}

export class ResetPasswordTokenDto {
  @IsString()
  @MinLength(20)
  @MaxLength(256)
  token: string;

  @IsString()
  @MinLength(10, { message: 'رمز عبور جدید باید حداقل ۱۰ کاراکتر باشد.' })
  @MaxLength(128)
  newPassword: string;
}

export class AdminUsersQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  q?: string;
}
