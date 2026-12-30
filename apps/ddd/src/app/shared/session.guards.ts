import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SESSION } from '@contracts';

export const authGuard: CanActivateFn = () => inject(SESSION).user() !== null || inject(Router).parseUrl('/login');

export const adminGuard: CanActivateFn = () => !!inject(SESSION).user()?.isAdmin || inject(Router).parseUrl('/login');
