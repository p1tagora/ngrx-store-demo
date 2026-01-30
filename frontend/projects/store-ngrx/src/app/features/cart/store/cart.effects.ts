import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, filter, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { CartService } from '../services/cart.service';
import * as CartActions from './cart.actions';
import { selectCart } from './cart.selectors';

@Injectable()
export class CartEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly cartService = inject(CartService);

  /**
   * Handles addToCart action from components.
   * If no cart exists, creates one first, then adds the item.
   */
  addToCart$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.addToCart),
      withLatestFrom(this.store.select(selectCart)),
      switchMap(([{ bookId, quantity }, cart]) => {
        if (!cart) {
          // Create cart first, then add item
          return this.cartService.createCart().pipe(
            switchMap(newCart =>
              this.cartService.addItem(newCart.id, { bookId, quantity }).pipe(
                map(updatedCart => CartActions.addItemSuccess({ cart: updatedCart })),
                catchError(error => {
                  const errorMessage = error.error?.message || error.message || 'Unknown error';
                  console.error('[Cart] Add Item Error:', error);
                  return of(CartActions.addItemFailure({ error: errorMessage }));
                })
              )
            ),
            catchError(error => {
              const errorMessage = error.error?.message || error.message || 'Unknown error';
              console.error('[Cart] Create Cart Error:', error);
              return of(CartActions.createCartFailure({ error: errorMessage }));
            })
          );
        }
        // Cart exists, just add item
        return this.cartService.addItem(cart.id, { bookId, quantity }).pipe(
          map(updatedCart => CartActions.addItemSuccess({ cart: updatedCart })),
          catchError(error => {
            const errorMessage = error.error?.message || error.message || 'Unknown error';
            console.error('[Cart] Add Item Error:', error);
            return of(CartActions.addItemFailure({ error: errorMessage }));
          })
        );
      })
    )
  );

  /**
   * Handles updateCartItem action from components.
   * Gets cart from store and updates the item.
   */
  updateCartItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.updateCartItem),
      withLatestFrom(this.store.select(selectCart)),
      filter(([, cart]) => cart !== null),
      switchMap(([{ itemId, quantity }, cart]) =>
        this.cartService.updateItem(cart!.id, itemId, { quantity }).pipe(
          map(updatedCart => CartActions.updateItemSuccess({ cart: updatedCart })),
          catchError(error => {
            const errorMessage = error.error?.message || error.message || 'Unknown error';
            console.error('[Cart] Update Item Error:', error);
            return of(CartActions.updateItemFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

  /**
   * Handles removeCartItem action from components.
   * Gets cart from store and removes the item.
   */
  removeCartItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.removeCartItem),
      withLatestFrom(this.store.select(selectCart)),
      filter(([, cart]) => cart !== null),
      switchMap(([{ itemId }, cart]) =>
        this.cartService.removeItem(cart!.id, itemId).pipe(
          map(updatedCart => CartActions.removeItemSuccess({ cart: updatedCart })),
          catchError(error => {
            const errorMessage = error.error?.message || error.message || 'Unknown error';
            console.error('[Cart] Remove Item Error:', error);
            return of(CartActions.removeItemFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

  /**
   * Handles checkoutCart action from components.
   * Gets cart from store and performs checkout.
   */
  checkoutCart$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.checkoutCart),
      withLatestFrom(this.store.select(selectCart)),
      filter(([, cart]) => cart !== null),
      switchMap(([, cart]) =>
        this.cartService.checkout(cart!.id).pipe(
          map(order => CartActions.checkoutSuccess({ order })),
          catchError(error => {
            const errorMessage = error.error?.message || error.message || 'Unknown error';
            console.error('[Cart] Checkout Error:', error);
            return of(CartActions.checkoutFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

  /**
   * Loads a cart by ID.
   */
  loadCart$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.loadCart),
      switchMap(({ id }) =>
        this.cartService.getCart(id).pipe(
          map(cart => CartActions.loadCartSuccess({ cart })),
          catchError(error => {
            const errorMessage = error.error?.message || error.message || 'Unknown error';
            console.error('[Cart] Load Cart Error:', error);
            return of(CartActions.loadCartFailure({ error: errorMessage }));
          })
        )
      )
    )
  );
}
