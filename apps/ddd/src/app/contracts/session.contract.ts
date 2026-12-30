import { InjectionToken, Signal } from '@angular/core';

export interface SessionUser {
  id: number;
  name: string;
  isAdmin: boolean;
}

/** Published by the auth context: who is signed in. */
export interface SessionPort {
  readonly user: Signal<SessionUser | null>;
  readonly token: Signal<string | null>;
  logout(): void;
}

export const SESSION = new InjectionToken<SessionPort>('SESSION');
