import { createAction, props } from '@ngrx/store';
import { Cart, Order } from '../../../models';

// Simple actions dispatched by components (no cartId needed)
export const addToCart = createAction(
  '[Cart] Add To Cart',
  props<{ bookId: number; quantity: number }>()
);

export const updateCartItem = createAction(
  '[Cart] Update Cart Item',
  props<{ itemId: number; quantity: number }>()
);

export const removeCartItem = createAction(
  '[Cart] Remove Cart Item',
  props<{ itemId: number }>()
);

export const checkoutCart = createAction('[Cart] Checkout Cart');

export const clearCart = createAction('[Cart] Clear Cart');

// Internal actions used by effects
export const createCart = createAction('[Cart API] Create Cart');

export const createCartSuccess = createAction(
  '[Cart API] Create Cart Success',
  props<{ cart: Cart }>()
);

export const createCartFailure = createAction(
  '[Cart API] Create Cart Failure',
  props<{ error: string }>()
);

export const loadCart = createAction(
  '[Cart API] Load Cart',
  props<{ id: number }>()
);

export const loadCartSuccess = createAction(
  '[Cart API] Load Cart Success',
  props<{ cart: Cart }>()
);

export const loadCartFailure = createAction(
  '[Cart API] Load Cart Failure',
  props<{ error: string }>()
);

export const addItemSuccess = createAction(
  '[Cart API] Add Item Success',
  props<{ cart: Cart }>()
);

export const addItemFailure = createAction(
  '[Cart API] Add Item Failure',
  props<{ error: string }>()
);

export const updateItemSuccess = createAction(
  '[Cart API] Update Item Success',
  props<{ cart: Cart }>()
);

export const updateItemFailure = createAction(
  '[Cart API] Update Item Failure',
  props<{ error: string }>()
);

export const removeItemSuccess = createAction(
  '[Cart API] Remove Item Success',
  props<{ cart: Cart }>()
);

export const removeItemFailure = createAction(
  '[Cart API] Remove Item Failure',
  props<{ error: string }>()
);

export const checkoutSuccess = createAction(
  '[Cart API] Checkout Success',
  props<{ order: Order }>()
);

export const checkoutFailure = createAction(
  '[Cart API] Checkout Failure',
  props<{ error: string }>()
);
