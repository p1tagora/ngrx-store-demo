import { Routes } from '@angular/router';
import { BookListComponent } from './features/books';
import { CartComponent } from './features/cart';

export const routes: Routes = [
  { path: 'books', component: BookListComponent },
  { path: 'cart', component: CartComponent },
  { path: '', redirectTo: 'books', pathMatch: 'full' },
];
