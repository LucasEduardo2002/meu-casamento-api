import { Controller, Get, Patch, Param, ParseIntPipe } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findActive() {
    return this.notificationsService.findActive();
  }

  @Patch('dismiss-all')
  dismissAll() {
    return this.notificationsService.dismissAll();
  }

  @Patch(':id/dismiss')
  dismiss(@Param('id', ParseIntPipe) id: number) {
    return this.notificationsService.dismiss(id);
  }
}
