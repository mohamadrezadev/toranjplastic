import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class RequestLoginOtpDto {
  @IsString()
  @MinLength(10)
  @MaxLength(20)
  mobile: string;
}

export class VerifyLoginOtpDto {
  @IsString()
  @MinLength(10)
  @MaxLength(20)
  mobile: string;

  @IsString()
  @Matches(/^\d{6}$/, { message: 'کد تأیید باید ۶ رقم باشد.' })
  otp: string;
}
