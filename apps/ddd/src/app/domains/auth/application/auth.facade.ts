import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DomainEvents, SessionPort } from '@contracts';
import { NotificationService } from '@shared';
import { Observable, tap } from 'rxjs';
import { Credentials, Registration, Session, renameUser } from '../domain/session.model';
import { AuthApi } from '../infrastructure/auth.api';

@Injectable({ providedIn: 'root' })
export class AuthFacade implements SessionPort {
  private readonly api = inject(AuthApi);
  private readonly router = inject(Router);
  private readonly events = inject(DomainEvents);
  private readonly notifications = inject(NotificationService);
  private readonly session = signal<Session | null>(null);

  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);

  constructor() {
    this.events
      .on('CustomerRenamed')
      .subscribe(({ customerId, name }) => this.session.update((s) => s && renameUser(s, customerId, name)));
  }

  login(credentials: Credentials): Observable<Session> {
    return this.api.login(credentials).pipe(tap((session) => this.start(session)));
  }

  register(registration: Registration): Observable<Session> {
    return this.api.register(registration).pipe(tap((session) => this.start(session)));
  }

  logout(): void {
    this.session.set(null);
    this.events.publish({ type: 'SessionEnded' });
    this.router.navigateByUrl('/login');
  }

  private start(session: Session): void {
    this.session.set(session);
    this.notifications.show(`Welcome, ${session.user.name}`);
  }
}
