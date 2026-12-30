import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/ui/header.component';
import { NotificationToastComponent } from './shared/ui/notification-toast.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, NotificationToastComponent],
  template: `<app-header /><main><router-outlet /></main><app-notification-toast />`,
})
export class AppComponent {}
