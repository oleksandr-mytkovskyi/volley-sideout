import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  /** The process is running. Must not check the database or other services. */
  @Get('live')
  live() {
    return { status: 'ok' };
  }
}
