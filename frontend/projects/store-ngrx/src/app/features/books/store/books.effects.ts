import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { BookService } from '../services/book.service';
import * as BooksActions from './books.actions';
import * as CartActions from '../../cart/store/cart.actions';

@Injectable()
export class BooksEffects {
  loadBooks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BooksActions.loadBooks),
      switchMap(() =>
        this.bookService.getBooks().pipe(
          map(books => BooksActions.loadBooksSuccess({ books })),
          catchError(error => {
            const errorMessage = error.error?.message || error.message || 'Unknown error';
            console.error('[Books] Load Books Error:', error);
            return of(BooksActions.loadBooksFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

  loadBook$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BooksActions.loadBook),
      switchMap(({ id }) =>
        this.bookService.getBook(id).pipe(
          map(book => BooksActions.loadBookSuccess({ book })),
          catchError(error => {
            const errorMessage = error.error?.message || error.message || 'Unknown error';
            console.error('[Books] Load Book Error:', error);
            return of(BooksActions.loadBookFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

  reloadBooksOnCheckout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.checkoutSuccess),
      map(() => BooksActions.loadBooks())
    )
  );

  constructor(
    private actions$: Actions,
    private bookService: BookService
  ) {}
}
