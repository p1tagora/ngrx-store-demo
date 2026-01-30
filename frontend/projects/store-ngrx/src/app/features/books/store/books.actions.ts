import { createAction, props } from '@ngrx/store';
import { Book } from '../../../models';

export const loadBooks = createAction('[Books] Load Books');

export const loadBooksSuccess = createAction(
  '[Books] Load Books Success',
  props<{ books: Book[] }>()
);

export const loadBooksFailure = createAction(
  '[Books] Load Books Failure',
  props<{ error: string }>()
);

export const loadBook = createAction(
  '[Books] Load Book',
  props<{ id: number }>()
);

export const loadBookSuccess = createAction(
  '[Books] Load Book Success',
  props<{ book: Book }>()
);

export const loadBookFailure = createAction(
  '[Books] Load Book Failure',
  props<{ error: string }>()
);

export const clearSelectedBook = createAction('[Books] Clear Selected Book');
