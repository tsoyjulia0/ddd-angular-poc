import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SESSION } from '@contracts';
import { WidgetSlotComponent } from '@shared';
import { UsersFacade } from '../application/users.facade';

@Component({
  selector: 'users-profile',
  imports: [FormsModule, WidgetSlotComponent],
  template: `
    <h1>Profile</h1>
    <form class="card" (ngSubmit)="save()">
      <label>Name <input name="name" [ngModel]="name()" (ngModelChange)="name.set($event)" data-testid="profile-name" /></label>
      <label>Address <input name="address" [ngModel]="address()" (ngModelChange)="address.set($event)" data-testid="profile-address" /></label>
      <button data-testid="save-profile">Save</button>
    </form>
    <app-widget-slot name="orders.summary" [inputs]="widgetInputs" />
    <app-widget-slot name="catalog.recommendations" [inputs]="widgetInputs" />
  `,
})
export class ProfileComponent {
  private readonly users = inject(UsersFacade);
  private readonly customerId = inject(SESSION).user()!.id;
  protected readonly widgetInputs = { customerId: this.customerId };
  protected readonly name = signal('');
  protected readonly address = signal('');

  constructor() {
    this.users.getCustomer(this.customerId).subscribe((customer) => {
      this.name.set(customer.name);
      this.address.set(customer.address);
    });
  }

  save(): void {
    this.users.updateProfile(this.customerId, { name: this.name(), address: this.address() }).subscribe();
  }
}
