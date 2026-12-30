import { Injectable, signal } from '@angular/core';
import { Notification } from '../models/notification.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nextId = 1;
  readonly current = signal<Notification | null>(null);

  show(message: string): void {
    this.current.set({ id: this.nextId++, message });
  }
}
