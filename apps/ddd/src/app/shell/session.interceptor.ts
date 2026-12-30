import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { SESSION } from '@contracts';

export const sessionInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(SESSION).token();
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
};
