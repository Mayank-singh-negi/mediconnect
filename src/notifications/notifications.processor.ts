import { Injectable } from '@nestjs/common';

@Injectable()
export class NotificationsProcessor {
  process(payload: { userId: string; channel: string; message: string }) {
    return {
      id: 'notification-job',
      userId: payload.userId,
      channel: payload.channel,
      payload: { message: payload.message },
      status: 'queued',
    };
  }
}
