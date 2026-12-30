import { Routes } from '@angular/router';
import { ProductDetailsComponent } from '../features/components/product-details/product-details.component';
import { ProductListComponent } from '../features/components/product-list/product-list.component';

export const routes: Routes = [
  { path: '', component: ProductListComponent },
  { path: ':id', component: ProductDetailsComponent },
];
