import { Routes } from '@angular/router';
import { adminGuard, authGuard } from '@shared';
import { ProfileComponent } from './presentation/profile.component';
import { UserListComponent } from './presentation/user-list.component';

export const routes: Routes = [
  { path: 'profile', canActivate: [authGuard], component: ProfileComponent },
  { path: '', canActivate: [adminGuard], component: UserListComponent },
];
