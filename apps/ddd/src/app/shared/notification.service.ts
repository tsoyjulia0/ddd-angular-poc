import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly current = signal<string | null>(null);

  show(message: string): void {
    this.current.set(message);
  }
}
