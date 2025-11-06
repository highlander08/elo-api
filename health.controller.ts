// health.controller.ts
import { Controller, Get } from '@nestjs/common';
import { InjectConnection } from '@nestjs/typeorm';
import { Connection } from 'typeorm';

@Controller('health')
export class HealthController {
  constructor(@InjectConnection() private connection: Connection) {}

  @Get('db')
  async checkDb() {
    try {
      await this.connection.query('SELECT 1');
      return { database: 'OK' };
    } catch (err) {
      return { database: 'ERROR', error: err.message };
    }
  }
}