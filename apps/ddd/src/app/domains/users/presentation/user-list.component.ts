import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { WidgetSlotComponent } from '@shared';
import { UsersFacade } from '../application/users.facade';

@Component({
  selector: 'users-list',
  imports: [WidgetSlotComponent],
  template: `
    <h1>Users</h1>
    <table class="card">
      <tr><th>Name</th><th>Email</th><th>Total spent</th></tr>
      @for (user of users(); track user.id) {
        <tr data-testid="user-row"><td>{{ user.name }}</td><td>{{ user.email }}</td><td data-testid="total-spent"><app-widget-slot name="orders.customer-total" [inputs]="{ customerId: user.id }" /></td></tr>
      }
    </table>
  `,
})
export class UserListComponent {
  protected readonly users = toSignal(inject(UsersFacade).getCustomers(), { initialValue: [] });
}
