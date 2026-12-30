import { Routes } from '@angular/router';
import { adminGuard } from '../core/guards/admin.guard';
import { authGuard } from '../core/guards/auth.guard';
import { UserListComponent } from '../features/components/user-list/user-list.component';
import { UserProfileComponent } from '../features/components/user-profile/user-profile.component';

export const routes: Routes = [
  { path: 'profile', canActivate: [authGuard], component: UserProfileComponent },
  { path: '', canActivate: [adminGuard], component: UserListComponent },
];
