import { createSelector } from '@ngrx/store';
import { selectAllBooks } from '../features/books/store/books.selectors';
import { selectCartItems } from '../features/cart/store/cart.selectors';

export const selectBooksWithAvailableStock = createSelector(
  selectAllBooks,
  selectCartItems,
  (books, cartItems) =>
    books.map(book => {
      const cartItem = cartItems.find(item => item.book.id === book.id);
      if (!cartItem) {
        return book;
      }
      return { ...book, stock: book.stock - cartItem.quantity };
    })
);
