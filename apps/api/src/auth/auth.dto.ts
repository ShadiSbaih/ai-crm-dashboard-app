import type { LoginInput, ProfileInput, RegisterInput } from '@crm/contracts';
import { IsNotEmpty, IsString, Matches, MinLength, ValidateIf } from 'class-validator';
export class LoginDto implements LoginInput {
  @IsString() @IsNotEmpty() email!: string;
  @IsString() @IsNotEmpty() password!: string;
}
export class RegisterDto extends LoginDto implements RegisterInput {
  @Matches(/^\S+@\S+\.\S+$/) declare email: string;
  @MinLength(6) declare password: string;
  @IsString() @IsNotEmpty() name!: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsString()
  company?: string;
}
export class ProfileDto implements ProfileInput {
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  name?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsString()
  company?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsString()
  avatar?: string;
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsString()
  @MinLength(6)
  password?: string;
}
