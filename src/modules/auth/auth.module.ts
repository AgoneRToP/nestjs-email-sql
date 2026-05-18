import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MailerService } from '@/core/mailers/mailer.service';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from '../users/models/user.model';

@Module({
  imports: [SequelizeModule.forFeature([User])],
  controllers: [AuthController],
  providers: [AuthService, MailerService],
})
export class AuthModule {}
