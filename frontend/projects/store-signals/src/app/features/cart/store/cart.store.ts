import { computed, inject } from '@angular/core';
import { signalStore, withState, withComputed, withMethods, patchState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap, catchError, EMPTY } from 'rxjs';
import { Cart } from '../../../models';
import { CartService } from '../services/cart.service';

interface CartState {
  cart: Cart | null;
  loading: boolean;
  error: string | null;
}

const initialCartState: CartState = {
  cart: null,
  loading: false,
  error: null,
};

export const CartStore = signalStore(
  { providedIn: 'root' },
  withState(initialCartState),
  withComputed((store) => ({
    cartItems: computed(() => store.cart()?.items ?? []),
    cartItemCount: computed(() =>
      (store.cart()?.items ?? []).reduce((sum, item) => sum + item.quantity, 0)
    ),
    cartTotal: computed(() =>
      (store.cart()?.items ?? []).reduce((sum, item) => sum + item.lineTotal, 0)
    ),
  })),
  withMethods((store) => {
    const cartService = inject(CartService);

    return {
      addToCart: rxMethod<{ bookId: number; quantity: number }>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap(({ bookId, quantity }) => {
            const cart = store.cart();
            if (!cart) {
              return cartService.createCart().pipe(
                switchMap((newCart) =>
                  cartService.addItem(newCart.id, { bookId, quantity })
                ),
                tap((updatedCart) =>
                  patchState(store, { cart: updatedCart, loading: false })
                ),
                catchError((error) => {
                  const errorMessage = error.error?.message || error.message || 'Unknown error';
                  console.error('[Cart] Add Item Error:', error);
                  patchState(store, { loading: false, error: errorMessage });
                  return EMPTY;
                })
              );
            }
            return cartService.addItem(cart.id, { bookId, quantity }).pipe(
              tap((updatedCart) =>
                patchState(store, { cart: updatedCart, loading: false })
              ),
              catchError((error) => {
                const errorMessage = error.error?.message || error.message || 'Unknown error';
                console.error('[Cart] Add Item Error:', error);
                patchState(store, { loading: false, error: errorMessage });
                return EMPTY;
              })
            );
          })
        )
      ),

      updateCartItem: rxMethod<{ itemId: number; quantity: number }>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap(({ itemId, quantity }) => {
            const cart = store.cart();
            if (!cart) return EMPTY;
            return cartService.updateItem(cart.id, itemId, { quantity }).pipe(
              tap((updatedCart) =>
                patchState(store, { cart: updatedCart, loading: false })
              ),
              catchError((error) => {
                const errorMessage = error.error?.message || error.message || 'Unknown error';
                console.error('[Cart] Update Item Error:', error);
                patchState(store, { loading: false, error: errorMessage });
                return EMPTY;
              })
            );
          })
        )
      ),

      removeCartItem: rxMethod<{ itemId: number }>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap(({ itemId }) => {
            const cart = store.cart();
            if (!cart) return EMPTY;
            return cartService.removeItem(cart.id, itemId).pipe(
              tap((updatedCart) =>
                patchState(store, { cart: updatedCart, loading: false })
              ),
              catchError((error) => {
                const errorMessage = error.error?.message || error.message || 'Unknown error';
                console.error('[Cart] Remove Item Error:', error);
                patchState(store, { loading: false, error: errorMessage });
                return EMPTY;
              })
            );
          })
        )
      ),

      checkout: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap(() => {
            const cart = store.cart();
            if (!cart) return EMPTY;
            return cartService.checkout(cart.id).pipe(
              tap(() =>
                patchState(store, { cart: null, loading: false })
              ),
              catchError((error) => {
                const errorMessage = error.error?.message || error.message || 'Unknown error';
                console.error('[Cart] Checkout Error:', error);
                patchState(store, { loading: false, error: errorMessage });
                return EMPTY;
              })
            );
          })
        )
      ),

      clearCart(): void {
        patchState(store, { cart: null, error: null });
      },
    };
  })
);
