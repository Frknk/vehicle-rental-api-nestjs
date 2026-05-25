import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { createSuccessResponse } from 'src/common/responses/success.response';
import { ParseUUIDAllPipe } from 'src/common/pipes/parse-uuid-all.pipe';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto) {
    const data = await this.usersService.create(createUserDto);
    // Quitar password_hash del retorno en caso de que esté presente
    if (data && 'password_hash' in data) {
      delete (data as any).password_hash;
    }
    return createSuccessResponse(data, 'Usuario creado correctamente', HttpStatus.CREATED);
  }

  @Get()
  async findAll() {
    const data = await this.usersService.findAll();
    return createSuccessResponse(data, 'Usuarios obtenidos correctamente');
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDAllPipe) id: string) {
    const data = await this.usersService.findOne(id);
    if (data && 'password_hash' in data) {
      delete (data as any).password_hash;
    }
    return createSuccessResponse(data, 'Usuario obtenido correctamente');
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDAllPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const data = await this.usersService.update(id, updateUserDto);
    return createSuccessResponse(data, 'Usuario actualizado correctamente');
  }

  @Delete(':id')
  async remove(@Param('id', ParseUUIDAllPipe) id: string) {
    const result = await this.usersService.remove(id);
    return createSuccessResponse(null, result.message);
  }
}
