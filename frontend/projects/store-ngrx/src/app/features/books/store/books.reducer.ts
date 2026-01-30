import { createReducer, on } from '@ngrx/store';
import { BookState, initialBookState } from './books.state';
import * as BooksActions from './books.actions';

export const booksReducer = createReducer(
  initialBookState,
  on(BooksActions.loadBooks, (state): BookState => ({
    ...state,
    loading: true,
    error: null
  })),
  on(BooksActions.loadBooksSuccess, (state, { books }): BookState => ({
    ...state,
    books,
    loading: false,
    error: null
  })),
  on(BooksActions.loadBooksFailure, (state, { error }): BookState => ({
    ...state,
    loading: false,
    error
  })),
  on(BooksActions.loadBook, (state): BookState => ({
    ...state,
    loading: true,
    error: null
  })),
  on(BooksActions.loadBookSuccess, (state, { book }): BookState => ({
    ...state,
    selectedBook: book,
    loading: false,
    error: null
  })),
  on(BooksActions.loadBookFailure, (state, { error }): BookState => ({
    ...state,
    loading: false,
    error
  })),
  on(BooksActions.clearSelectedBook, (state): BookState => ({
    ...state,
    selectedBook: null
  }))
);
