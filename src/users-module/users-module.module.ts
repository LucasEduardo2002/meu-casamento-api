import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModuleService } from './users-module.service';
import { UsersModuleController } from './users-module.controller';
import { Guest } from './entities/guest.entity';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [TypeOrmModule.forFeature([Guest]), NotificationsModule],
  controllers: [UsersModuleController],
  providers: [UsersModuleService],
})
export class UsersModuleModule {}
