import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

export type AdminNotificationType = 'rsvp_confirmed' | 'gift_claimed';

@Entity('admin_notification')
export class AdminNotification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: ['rsvp_confirmed', 'gift_claimed'],
  })
  type: AdminNotificationType;

  @Column({ type: 'varchar' })
  guest_name: string;

  @Column({ type: 'varchar', nullable: true })
  gift_name: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  gift_price: number | null;

  @Column({
    type: 'enum',
    enum: ['pix', 'external_purchase'],
    nullable: true,
  })
  payment_method: 'pix' | 'external_purchase' | null;

  @Column({ type: 'boolean', default: false })
  has_absentees: boolean;

  @Column({ type: 'text', nullable: true })
  absent_names: string | null;

  @Column({ type: 'integer', nullable: true })
  reference_id: number | null;

  @Column({ type: 'boolean', default: false })
  dismissed: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  dismissed_at: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}
