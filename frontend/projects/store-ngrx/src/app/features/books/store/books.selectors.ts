import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BookState } from './books.state';

export const selectBooksState = createFeatureSelector<BookState>('books');

export const selectAllBooks = createSelector(
  selectBooksState,
  (state: BookState) => state.books
);

export const selectSelectedBook = createSelector(
  selectBooksState,
  (state: BookState) => state.selectedBook
);

export const selectBooksLoading = createSelector(
  selectBooksState,
  (state: BookState) => state.loading
);

export const selectBooksError = createSelector(
  selectBooksState,
  (state: BookState) => state.error
);
