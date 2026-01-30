import { BookState } from '../features/books/store/books.state';
import { CartState } from '../features/cart/store/cart.state';

export interface AppState {
  books: BookState;
  cart: CartState;
}
