import { Component, inject, signal } from '@angular/core';
import { forkJoin, map, switchMap } from 'rxjs';
import { User } from '../../../core/models/user.model';
import { OrderService } from '../../../core/services/order.service';
import { UserService } from '../../../core/services/user.service';
import { MoneyPipe } from '../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-user-list',
  imports: [MoneyPipe],
  template: `
    <h1>Users</h1>
    <table class="card">
      <tr><th>Name</th><th>Email</th><th>Total spent</th></tr>
      @for (row of rows(); track row.user.id) {
        <tr data-testid="user-row"><td>{{ row.user.name }}</td><td>{{ row.user.email }}</td><td data-testid="total-spent">{{ row.spent | money }}</td></tr>
      }
    </table>
  `,
})
export class UserListComponent {
  private readonly userService = inject(UserService);
  private readonly orderService = inject(OrderService);
  protected readonly rows = signal<{ user: User; spent: number }[]>([]);

  constructor() {
    this.userService
      .getUsers()
      .pipe(switchMap((users) => forkJoin(users.map((user) => this.orderService.getTotalSpent(user.id).pipe(map((spent) => ({ user, spent })))))))
      .subscribe((rows) => this.rows.set(rows));
  }
}
