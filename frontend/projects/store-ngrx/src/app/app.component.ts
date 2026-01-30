import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { BookListComponent } from './features/books';
import { CartComponent, selectCartItemCount } from './features/cart';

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
