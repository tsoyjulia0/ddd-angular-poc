import { Injectable } from '@angular/core';
import { Observable, Subject, filter } from 'rxjs';

export type DomainEvent =
  | { type: 'SessionEnded' }
  | { type: 'CustomerRenamed'; customerId: number; name: string }
  | { type: 'OrderPlaced'; orderId: number };

@Injectable({ providedIn: 'root' })
export class DomainEvents {
  private readonly events = new Subject<DomainEvent>();

  publish(event: DomainEvent): void {
    this.events.next(event);
  }

  on<T extends DomainEvent['type']>(type: T): Observable<Extract<DomainEvent, { type: T }>> {
    return this.events.pipe(filter((e): e is Extract<DomainEvent, { type: T }> => e.type === type));
  }
}
