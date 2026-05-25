import { Injectable } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {

  async register(dto: RegisterDto) {

    return {
      message: "register ok",
      data: dto
    }
  }

  async login(dto: LoginDto) {

    return {
      message: "login ok",
      data: dto
    }
  }
}