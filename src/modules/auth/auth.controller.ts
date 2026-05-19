import { Body, Controller, Get, Post, Render, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Response } from 'express';
import { LoginDto, RegisterDto } from './dtos';

@Controller('auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Get('register')
  @Render('register')
  getRegister() {
    return {};
  }

  @Post('register')
  async register(@Body() payload: RegisterDto, @Res() res: Response) {
    try {
      await this.service.register(payload, res);
      
      return res.render('register', { 
        success: 'Регистрация успешна! Проверьте почту для активации.' 
      });
    } catch (error: any) {
      return res.render('register', { 
        error: error.message || 'Ошибка регистрации',
        email: payload.email,
        name: payload.name
      });
    }
  }

  @Get('login')
  @Render('login')
  getLogin() {
    return {};
  }

  @Post('login')
  async signIn(@Body() payload: LoginDto, @Res() res: Response) {
    try {
      const user: any = await this.service.login(payload, res);
      
      return res.send(`<h1>Добро пожаловать, ${user.email}! Вы успешно вошли.</h1>`);
    } catch (error: any) {
      return res.render('login', { 
        error: error.message || 'Неверный email или пароль',
        email: payload.email 
      });
    }
  }
}
