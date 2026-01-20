import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { BookService } from '../../services/book.service';
import * as BooksActions from './books.actions';

@Injectable()
export class BooksEffects {
  loadBooks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BooksActions.loadBooks),
      switchMap(() =>
        this.bookService.getBooks().pipe(
          map(books => BooksActions.loadBooksSuccess({ books })),
          catchError(error => of(BooksActions.loadBooksFailure({ error: error.message })))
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
          catchError(error => of(BooksActions.loadBookFailure({ error: error.message })))
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private bookService: BookService
  ) {}
}
