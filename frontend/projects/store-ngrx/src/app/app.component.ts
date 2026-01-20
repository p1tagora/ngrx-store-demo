import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { BookListComponent } from './components/book-list/book-list.component';
import { CartComponent } from './components/cart/cart.component';
import { selectCartItemCount } from './store/cart/cart.selectors';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AsyncPipe, BookListComponent, CartComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  private readonly store = inject(Store);

  readonly title = 'Classic NgRx Store';
  activeTab: 'books' | 'cart' = 'books';
  readonly cartItemCount$: Observable<number> = this.store.select(selectCartItemCount);

  setActiveTab(tab: 'books' | 'cart'): void {
    this.activeTab = tab;
  }
}
