import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { CartService } from '../../services/cart.service';
import * as CartActions from './cart.actions';

@Injectable()
export class CartEffects {
  createCart$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.createCart),
      switchMap(() =>
        this.cartService.createCart().pipe(
          map(cart => CartActions.createCartSuccess({ cart })),
          catchError(error => of(CartActions.createCartFailure({ error: error.message })))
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
          catchError(error => of(CartActions.loadCartFailure({ error: error.message })))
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
          catchError(error => of(CartActions.addItemFailure({ error: error.message })))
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
          catchError(error => of(CartActions.updateItemFailure({ error: error.message })))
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
          catchError(error => of(CartActions.removeItemFailure({ error: error.message })))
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
          catchError(error => of(CartActions.checkoutFailure({ error: error.message })))
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private cartService: CartService
  ) {}
}
