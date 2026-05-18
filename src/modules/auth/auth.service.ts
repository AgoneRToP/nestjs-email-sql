import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from '../users/models/user.model';
import { MailerService } from '@/core/mailers/mailer.service';
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { LoginDto, RegisterDto } from './dtos';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000/auth/activate';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User) private readonly model: typeof User,
    private readonly mailService: MailerService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(payload: RegisterDto, res: Response) {
    const existing = await this.model.findOne({
      where: { email: payload.email },
    });

    if (existing) {
      throw new ConflictException('User already exists!');
    }

    const hashedPass = await this.hashPass(payload.password);

    const user = await this.model.create({
      email: payload.email,
      name: payload.name,
      password: hashedPass,
    });

    const activationUrl = BASE_URL + `?userId=${user.id}`;

    this.mailService.sendActivationMail({
      user,
      activationUrl,
      expirationHours: 24,
      expirationDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const accessToken = await this.generateAccessToken({
      id: user.id,
    });

    const refreshToken = await this.generateRefreshToken({
      id: user.id,
    });

    res.cookie('accessToken', accessToken, {
      signed: true,
      expires: new Date(
        Date.now() +
          (this.configService.get<number>('ACCESS_TOKEN_EXPIRE_TIME') || 0) *
            1000,
      ),
    });
    res.cookie('refreshToken', refreshToken, { signed: true });

    return {
      success: true,
      data: user,
    };
  }

  async login(payload: LoginDto, res: Response) {
    const existing = await this.model.findOne({
      where: { email: payload.email },
    });

    if (!existing) {
      throw new NotFoundException('User not found');
    }

    const isSame = await this.comparePass(payload.password, existing.password);

    if (!isSame) {
      throw new ConflictException('Password mismatch!');
    }

    const accessToken = await this.generateAccessToken({
      id: existing.id,
    });

    const refreshToken = await this.generateRefreshToken({
      id: existing.id,
    });

    res.cookie('accessToken', accessToken, {
      signed: true,
      expires: new Date(
        Date.now() +
          (this.configService.get<number>('ACCESS_TOKEN_EXPIRE_TIME') || 0) *
            1000,
      ),
    });
    res.cookie('refreshToken', refreshToken, { signed: true });

    return res.json({
      success: true,
      data: existing,
    });
  }

  async activateUser() {}

  private async hashPass(pass: string) {
    const hashed = await bcrypt.hash(pass, 10);
    return hashed;
  }

  private async comparePass(originalPass: string, hashedPass: string) {
    const isSame = await bcrypt.compare(originalPass, hashedPass);
    return isSame;
  }

  private async generateAccessToken(payload: { id: string }) {
    const token = await this.jwtService.signAsync(payload, {
      secret: this.configService.get('jwt.access_key'),
      expiresIn: this.configService.get('jwt.access_time'),
    });
    return token;
  }

  private async generateRefreshToken(payload: { id: string }) {
    const token = await this.jwtService.signAsync(payload, {
      secret: this.configService.get('jwt.refresh_key'),
      expiresIn: this.configService.get('jwt.refresh_time'),
    });
    return token;
  }
}
