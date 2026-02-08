import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Book } from '../../../../models';
import { selectBooksWithAvailableStock } from '../../../../store';
import * as BooksActions from '../../store/books.actions';
import * as CartActions from '../../../cart/store/cart.actions';
import { selectBooksLoading, selectBooksError } from '../../store/books.selectors';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [AsyncPipe],
  templateUrl: './book-list.component.html',
  styleUrl: './book-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookListComponent implements OnInit {
  private readonly store = inject(Store);

  readonly books$: Observable<Book[]> = this.store.select(selectBooksWithAvailableStock);
  readonly loading$: Observable<boolean> = this.store.select(selectBooksLoading);
  readonly error$: Observable<string | null> = this.store.select(selectBooksError);

  ngOnInit(): void {
    this.store.dispatch(BooksActions.loadBooks());
  }

  addToCart(bookId: number): void {
    this.store.dispatch(CartActions.addToCart({ bookId, quantity: 1 }));
  }
}
