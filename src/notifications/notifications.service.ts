import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdminNotification, AdminNotificationType } from './entities/admin-notification.entity';

export interface CreateRsvpNotificationPayload {
  guestId: number;
  guestName: string;
  hasAbsentees?: boolean;
  absentNames?: string | null;
}

export interface CreateGiftClaimNotificationPayload {
  giftId: number;
  buyerName: string;
  giftName: string;
  giftPrice?: number | string | null;
  paymentMethod?: 'pix' | 'external_purchase' | null;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(AdminNotification)
    private notificationsRepository: Repository<AdminNotification>,
  ) {}

  async createRsvpNotification(payload: CreateRsvpNotificationPayload): Promise<AdminNotification> {
    const notification = this.notificationsRepository.create({
      type: 'rsvp_confirmed',
      guest_name: payload.guestName,
      has_absentees: !!payload.hasAbsentees,
      absent_names: payload.absentNames || null,
      reference_id: payload.guestId,
      dismissed: false,
    });
    return await this.notificationsRepository.save(notification);
  }

  async createGiftClaimNotification(payload: CreateGiftClaimNotificationPayload): Promise<AdminNotification> {
    const numericPrice =
      payload.giftPrice !== undefined && payload.giftPrice !== null
        ? typeof payload.giftPrice === 'number'
          ? payload.giftPrice
          : parseFloat(String(payload.giftPrice))
        : null;

    const notification = this.notificationsRepository.create({
      type: 'gift_claimed',
      guest_name: payload.buyerName,
      gift_name: payload.giftName,
      gift_price: numericPrice !== null && !isNaN(numericPrice) ? numericPrice : null,
      payment_method: payload.paymentMethod || null,
      reference_id: payload.giftId,
      dismissed: false,
    });
    return await this.notificationsRepository.save(notification);
  }

  async findActive(): Promise<AdminNotification[]> {
    return await this.notificationsRepository.find({
      where: { dismissed: false },
      order: { created_at: 'DESC', id: 'DESC' },
    });
  }

  async dismiss(id: number): Promise<AdminNotification> {
    const notification = await this.notificationsRepository.findOneBy({ id });
    if (!notification) {
      throw new NotFoundException(`Notificação com ID ${id} não encontrada`);
    }
    notification.dismissed = true;
    notification.dismissed_at = new Date();
    return await this.notificationsRepository.save(notification);
  }

  async dismissAll(): Promise<{ dismissedCount: number }> {
    const result = await this.notificationsRepository.update(
      { dismissed: false },
      { dismissed: true, dismissed_at: new Date() },
    );
    return { dismissedCount: result.affected || 0 };
  }

  async dismissByReference(type: AdminNotificationType, referenceId: number): Promise<void> {
    await this.notificationsRepository.update(
      { type, reference_id: referenceId, dismissed: false },
      { dismissed: true, dismissed_at: new Date() },
    );
  }
}
