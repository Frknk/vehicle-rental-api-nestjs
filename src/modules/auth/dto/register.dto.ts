import { IsEmail, IsNotEmpty, MinLength } from "class-validator";

export class RegisterDto {

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @MinLength(8)
  @IsNotEmpty()
  password: string;
}
