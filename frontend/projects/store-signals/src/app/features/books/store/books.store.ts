import { computed, inject } from '@angular/core';
import { signalStore, withState, withComputed, withMethods, patchState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap, catchError, EMPTY } from 'rxjs';
import { Book } from '../../../models';
import { BookService } from '../services/book.service';
import { CartStore } from '../../cart/store/cart.store';

interface BookState {
  books: Book[];
  selectedBook: Book | null;
  loading: boolean;
  error: string | null;
}

const initialBookState: BookState = {
  books: [],
  selectedBook: null,
  loading: false,
  error: null,
};

export const BooksStore = signalStore(
  { providedIn: 'root' },
  withState(initialBookState),
  withComputed((store) => {
    const cartStore = inject(CartStore);

    return {
      booksWithAvailableStock: computed(() => {
        const books = store.books();
        const cartItems = cartStore.cartItems();
        return books.map((book) => {
          const cartItem = cartItems.find((item) => item.book.id === book.id);
          if (!cartItem) return book;
          return { ...book, stock: book.stock - cartItem.quantity };
        });
      }),
    };
  }),
  withMethods((store) => {
    const bookService = inject(BookService);

    return {
      loadBooks: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap(() =>
            bookService.getBooks().pipe(
              tap((books) =>
                patchState(store, { books, loading: false })
              ),
              catchError((error) => {
                const errorMessage = error.error?.message || error.message || 'Unknown error';
                console.error('[Books] Load Books Error:', error);
                patchState(store, { loading: false, error: errorMessage });
                return EMPTY;
              })
            )
          )
        )
      ),

      loadBook: rxMethod<number>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap((id) =>
            bookService.getBook(id).pipe(
              tap((book) =>
                patchState(store, { selectedBook: book, loading: false })
              ),
              catchError((error) => {
                const errorMessage = error.error?.message || error.message || 'Unknown error';
                console.error('[Books] Load Book Error:', error);
                patchState(store, { loading: false, error: errorMessage });
                return EMPTY;
              })
            )
          )
        )
      ),

      clearSelectedBook(): void {
        patchState(store, { selectedBook: null });
      },
    };
  })
);
