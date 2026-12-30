import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NotificationService } from '@shared';
import { HeaderComponent } from './header.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent],
  template: `
    <app-header />
    <main><router-outlet /></main>
    @if (notifications.current(); as message) { <div class="toast" role="status" data-testid="toast">{{ message }}</div> }
  `,
})
export class AppComponent {
  protected readonly notifications = inject(NotificationService);
}
