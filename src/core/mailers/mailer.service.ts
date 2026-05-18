import { Injectable } from '@nestjs/common';
import path from 'node:path';
import fs from 'node:fs';
import { createTransport, Transporter } from 'nodemailer';
import Handlebars from 'handlebars';

@Injectable()
export class MailerService {
  private transport: Transporter;

  constructor() {
    this.transport = createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GOOGLE_EMAIL,
        pass: process.env.GOOGLE_APP_PASSWORD,
      },
    });
  }

  async sendActivationMail({
    user,
    activationUrl,
    expirationDate,
    expirationHours,
  }) {
    try {
      const templatePath = path.join(
        __dirname,
        'templates',
        'activation-email.hbs',
      );
      const templateSource = fs.readFileSync(templatePath, 'utf-8');
      const compiledTemplate = Handlebars.compile(templateSource);

      const templateData = {
        userName: user.name || 'User',
        userEmail: user.email,
        activationUrl: activationUrl,
        expirationHours: expirationHours,
        expirationDate: expirationDate,
      };

      const htmlContent = compiledTemplate(templateData);

      await this.transport.sendMail({
        to: 'axewarred@gmail.com',
        html: htmlContent,
        subject: 'Activate Your Account - Welcome! 🎉',
      });
    } catch (error) {
      console.log(error);
    }
  }
}
