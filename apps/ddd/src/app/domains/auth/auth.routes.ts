import { Routes } from '@angular/router';
import { LoginComponent } from './presentation/login.component';
import { RegisterComponent } from './presentation/register.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
];
