import { Book, Cart } from '../models';

export interface BookState {
  books: Book[];
  selectedBook: Book | null;
  loading: boolean;
  error: string | null;
}

export interface CartState {
  cart: Cart | null;
  loading: boolean;
  error: string | null;
}

export interface AppState {
  books: BookState;
  cart: CartState;
}

export const initialBookState: BookState = {
  books: [],
  selectedBook: null,
  loading: false,
  error: null
};

export const initialCartState: CartState = {
  cart: null,
  loading: false,
  error: null
};
