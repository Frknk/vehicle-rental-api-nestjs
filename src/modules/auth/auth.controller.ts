import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { Public } from 'src/common/decorators/public.decorator';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';

@Controller('auth')
export class AuthController {

  constructor(
    private authService: AuthService,
  ) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() dto: RegisterDto,
  ) {
    const result = await this.authService.register(dto);
    if (result.user && 'password_hash' in result.user) {
      delete (result.user as any).password_hash;
    }
    return createSuccessResponse(result.user, result.message, HttpStatus.CREATED);
  }

  @Public()
  @Post('login')
  async login(
    @Body() dto: LoginDto,
  ) {
    const result = await this.authService.login(dto);
    const data = {
      access_token: result.access_token,
      user: result.user,
    };
    return createSuccessResponse(data, result.message);
  }
}
