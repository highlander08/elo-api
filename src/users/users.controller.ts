// users.controller.ts
import { Controller, Post, Body, Get, Param, HttpException, HttpStatus, ConflictException } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(@Body() createUserDto: { 
    name: string; 
    email: string; 
    password: string;
  }) {
    try {
      const user = await this.usersService.createUser(createUserDto);
      return {
        success: true,
        data: user,
        message: 'Usuário criado com sucesso'
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw new HttpException(
          {
            success: false,
            message: error.message
          },
          HttpStatus.CONFLICT
        );
      }
      
      throw new HttpException(
        {
          success: false,
          message: 'Erro interno do servidor'
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get()
  async findAll() {
    const users = await this.usersService.findAll();
    return {
      success: true,
      data: users
    };
  }

  @Get(':email')
  async findByEmail(@Param('email') email: string) {
    const user = await this.usersService.findByEmail(email);
    return {
      success: true,
      data: user
    };
  }
}