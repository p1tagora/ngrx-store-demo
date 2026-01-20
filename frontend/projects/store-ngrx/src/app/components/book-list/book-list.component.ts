import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { Book } from '../../models';
import * as BooksActions from '../../store/books/books.actions';
import * as CartActions from '../../store/cart/cart.actions';
import { selectAllBooks, selectBooksLoading, selectBooksError } from '../../store/books/books.selectors';
import { selectCart } from '../../store/cart/cart.selectors';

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

  readonly books$: Observable<Book[]> = this.store.select(selectAllBooks);
  readonly loading$: Observable<boolean> = this.store.select(selectBooksLoading);
  readonly error$: Observable<string | null> = this.store.select(selectBooksError);

  ngOnInit(): void {
    this.store.dispatch(BooksActions.loadBooks());
  }

  addToCart(bookId: number): void {
    this.store.select(selectCart).pipe(take(1)).subscribe(cart => {
      if (!cart) {
        this.store.dispatch(CartActions.createCart());

        // Wait for cart creation, then add item
        this.store.select(selectCart).pipe(
          take(1)
        ).subscribe(newCart => {
          if (newCart) {
            this.store.dispatch(CartActions.addItem({
              cartId: newCart.id,
              bookId,
              quantity: 1
            }));
          }
        });
      } else {
        this.store.dispatch(CartActions.addItem({
          cartId: cart.id,
          bookId,
          quantity: 1
        }));
      }
    });
  }
}
