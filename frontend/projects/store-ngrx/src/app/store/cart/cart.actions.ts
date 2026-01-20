import { createAction, props } from '@ngrx/store';
import { Cart, CartItem, Order } from '../../models';

export const createCart = createAction('[Cart] Create Cart');

export const createCartSuccess = createAction(
  '[Cart] Create Cart Success',
  props<{ cart: Cart }>()
);

export const createCartFailure = createAction(
  '[Cart] Create Cart Failure',
  props<{ error: string }>()
);

export const loadCart = createAction(
  '[Cart] Load Cart',
  props<{ id: number }>()
);

export const loadCartSuccess = createAction(
  '[Cart] Load Cart Success',
  props<{ cart: Cart }>()
);

export const loadCartFailure = createAction(
  '[Cart] Load Cart Failure',
  props<{ error: string }>()
);

export const addItem = createAction(
  '[Cart] Add Item',
  props<{ cartId: number; bookId: number; quantity: number }>()
);

export const addItemSuccess = createAction(
  '[Cart] Add Item Success',
  props<{ cart: Cart }>()
);

export const addItemFailure = createAction(
  '[Cart] Add Item Failure',
  props<{ error: string }>()
);

export const updateItem = createAction(
  '[Cart] Update Item',
  props<{ cartId: number; itemId: number; quantity: number }>()
);

export const updateItemSuccess = createAction(
  '[Cart] Update Item Success',
  props<{ cart: Cart }>()
);

export const updateItemFailure = createAction(
  '[Cart] Update Item Failure',
  props<{ error: string }>()
);

export const removeItem = createAction(
  '[Cart] Remove Item',
  props<{ cartId: number; itemId: number }>()
);

export const removeItemSuccess = createAction(
  '[Cart] Remove Item Success',
  props<{ cart: Cart }>()
);

export const removeItemFailure = createAction(
  '[Cart] Remove Item Failure',
  props<{ error: string }>()
);

export const checkout = createAction(
  '[Cart] Checkout',
  props<{ cartId: number }>()
);

export const checkoutSuccess = createAction(
  '[Cart] Checkout Success',
  props<{ order: Order }>()
);

export const checkoutFailure = createAction(
  '[Cart] Checkout Failure',
  props<{ error: string }>()
);

export const clearCart = createAction('[Cart] Clear Cart');
