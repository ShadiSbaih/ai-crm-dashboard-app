import type { User } from '@crm/contracts';
import { Body, Controller, Get, HttpCode, Patch, Post } from '@nestjs/common';
import { LoginDto, ProfileDto, RegisterDto } from './auth.dto.js';
import { AuthService } from './auth.service.js';
import { CurrentUser, Public } from './current-user.js';
@Controller('auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}
  @Public() @Post('register') async register(@Body() input: RegisterDto) {
    return { data: await this.service.register(input) };
  }
  @Public() @Post('login') @HttpCode(200) async login(@Body() input: LoginDto) {
    return { data: await this.service.login(input) };
  }
  @Get('me') me(@CurrentUser() user: User) {
    return { data: user };
  }
  @Patch('profile') async profile(@CurrentUser() user: User, @Body() input: ProfileDto) {
    return { data: await this.service.updateProfile(user.id, input) };
  }
}
