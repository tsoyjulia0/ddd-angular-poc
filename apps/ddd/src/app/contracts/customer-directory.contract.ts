import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface CustomerContact {
  name: string;
  address: string;
}

/** Published by the users context: contact data needed to fulfil an order. */
export interface CustomerDirectoryPort {
  getContact(customerId: number): Observable<CustomerContact>;
}

export const CUSTOMER_DIRECTORY = new InjectionToken<CustomerDirectoryPort>('CUSTOMER_DIRECTORY');
