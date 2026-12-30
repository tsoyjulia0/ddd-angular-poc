import { Component, inject } from '@angular/core';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-notification-toast',
  template: `@if (notifications.current(); as n) { <div class="toast" role="status" data-testid="toast">{{ n.message }}</div> }`,
})
export class NotificationToastComponent {
  protected readonly notifications = inject(NotificationService);
}
