import { Routes } from '@angular/router';
import { LoginComponent } from '../features/components/login/login.component';
import { RegisterComponent } from '../features/components/register/register.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
];
