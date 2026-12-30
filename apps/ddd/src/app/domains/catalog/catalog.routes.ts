import { Routes } from '@angular/router';
import { ProductDetailsComponent } from './presentation/product-details.component';
import { ProductListComponent } from './presentation/product-list.component';

export const routes: Routes = [
  { path: '', component: ProductListComponent },
  { path: ':id', component: ProductDetailsComponent },
];
