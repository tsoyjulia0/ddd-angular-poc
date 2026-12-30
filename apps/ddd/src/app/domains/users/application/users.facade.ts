import { Injectable, inject } from '@angular/core';
import { CustomerContact, CustomerDirectoryPort, DomainEvents } from '@contracts';
import { NotificationService } from '@shared';
import { Observable, map, tap } from 'rxjs';
import { Customer, ProfileChanges } from '../domain/customer.model';
import { UsersApi } from '../infrastructure/users.api';

@Injectable({ providedIn: 'root' })
export class UsersFacade implements CustomerDirectoryPort {
  private readonly api = inject(UsersApi);
  private readonly events = inject(DomainEvents);
  private readonly notifications = inject(NotificationService);

  getCustomer(id: number): Observable<Customer> {
    return this.api.get(id);
  }

  getCustomers(): Observable<Customer[]> {
    return this.api.list();
  }

  getContact(customerId: number): Observable<CustomerContact> {
    return this.api.get(customerId).pipe(map(({ name, address }) => ({ name, address })));
  }

  updateProfile(id: number, changes: ProfileChanges): Observable<Customer> {
    return this.api.update(id, changes).pipe(
      tap((customer) => {
        this.events.publish({ type: 'CustomerRenamed', customerId: customer.id, name: customer.name });
        this.notifications.show('Profile saved');
      }),
    );
  }
}
