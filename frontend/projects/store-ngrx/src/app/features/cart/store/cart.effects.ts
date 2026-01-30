import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { CartService } from '../services/cart.service';
import * as CartActions from './cart.actions';

@Injectable()
export class CartEffects {
  createCart$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.createCart),
      switchMap(() =>
        this.cartService.createCart().pipe(
          map(cart => CartActions.createCartSuccess({ cart })),
          catchError(error => {
            const errorMessage = error.error?.message || error.message || 'Unknown error';
            console.error('[Cart] Create Cart Error:', error);
            return of(CartActions.createCartFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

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

  addItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.addItem),
      switchMap(({ cartId, bookId, quantity }) =>
        this.cartService.addItem(cartId, { bookId, quantity }).pipe(
          map(cart => CartActions.addItemSuccess({ cart })),
          catchError(error => {
            const errorMessage = error.error?.message || error.message || 'Unknown error';
            console.error('[Cart] Add Item Error:', error);
            return of(CartActions.addItemFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

  updateItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.updateItem),
      switchMap(({ cartId, itemId, quantity }) =>
        this.cartService.updateItem(cartId, itemId, { quantity }).pipe(
          map(cart => CartActions.updateItemSuccess({ cart })),
          catchError(error => {
            const errorMessage = error.error?.message || error.message || 'Unknown error';
            console.error('[Cart] Update Item Error:', error);
            return of(CartActions.updateItemFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

  removeItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.removeItem),
      switchMap(({ cartId, itemId }) =>
        this.cartService.removeItem(cartId, itemId).pipe(
          map(cart => CartActions.removeItemSuccess({ cart })),
          catchError(error => {
            const errorMessage = error.error?.message || error.message || 'Unknown error';
            console.error('[Cart] Remove Item Error:', error);
            return of(CartActions.removeItemFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

  checkout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.checkout),
      switchMap(({ cartId }) =>
        this.cartService.checkout(cartId).pipe(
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

  constructor(
    private actions$: Actions,
    private cartService: CartService
  ) {}
}
