import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt'; // 1. Импортируем сам модуль
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from '../users/models/user.model';
import { MailerService } from '@/core/mailers/mailer.service';

@Module({
  imports: [
    SequelizeModule.forFeature([User]),
    JwtModule.register({}), 
  ],
  providers: [AuthService, MailerService],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}
