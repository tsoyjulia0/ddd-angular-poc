import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { mockApiInterceptor } from '../../../../../mock-api/mock-api.interceptor';
import { routes } from './app.routes';
import { provideDomainContracts } from './composition';
import { sessionInterceptor } from './session.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([sessionInterceptor, mockApiInterceptor])),
    provideDomainContracts(),
  ],
};
