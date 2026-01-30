import { createReducer, on } from '@ngrx/store';
import { CartState, initialCartState } from './cart.state';
import * as CartActions from './cart.actions';

export const cartReducer = createReducer(
  initialCartState,

  // Loading states for component-dispatched actions
  on(CartActions.addToCart, (state): CartState => ({
    ...state,
    loading: true,
    error: null
  })),
  on(CartActions.updateCartItem, (state): CartState => ({
    ...state,
    loading: true,
    error: null
  })),
  on(CartActions.removeCartItem, (state): CartState => ({
    ...state,
    loading: true,
    error: null
  })),
  on(CartActions.checkoutCart, (state): CartState => ({
    ...state,
    loading: true,
    error: null
  })),

  // Internal cart creation
  on(CartActions.createCart, (state): CartState => ({
    ...state,
    loading: true,
    error: null
  })),
  on(CartActions.createCartSuccess, (state, { cart }): CartState => ({
    ...state,
    cart,
    loading: false,
    error: null
  })),
  on(CartActions.createCartFailure, (state, { error }): CartState => ({
    ...state,
    loading: false,
    error
  })),

  // Load cart
  on(CartActions.loadCart, (state): CartState => ({
    ...state,
    loading: true,
    error: null
  })),
  on(CartActions.loadCartSuccess, (state, { cart }): CartState => ({
    ...state,
    cart,
    loading: false,
    error: null
  })),
  on(CartActions.loadCartFailure, (state, { error }): CartState => ({
    ...state,
    loading: false,
    error
  })),

  // Add item
  on(CartActions.addItemSuccess, (state, { cart }): CartState => ({
    ...state,
    cart,
    loading: false,
    error: null
  })),
  on(CartActions.addItemFailure, (state, { error }): CartState => ({
    ...state,
    loading: false,
    error
  })),

  // Update item
  on(CartActions.updateItemSuccess, (state, { cart }): CartState => ({
    ...state,
    cart,
    loading: false,
    error: null
  })),
  on(CartActions.updateItemFailure, (state, { error }): CartState => ({
    ...state,
    loading: false,
    error
  })),

  // Remove item
  on(CartActions.removeItemSuccess, (state, { cart }): CartState => ({
    ...state,
    cart,
    loading: false,
    error: null
  })),
  on(CartActions.removeItemFailure, (state, { error }): CartState => ({
    ...state,
    loading: false,
    error
  })),

  // Checkout
  on(CartActions.checkoutSuccess, (state): CartState => ({
    ...state,
    cart: null,
    loading: false,
    error: null
  })),
  on(CartActions.checkoutFailure, (state, { error }): CartState => ({
    ...state,
    loading: false,
    error
  })),

  // Clear cart
  on(CartActions.clearCart, (state): CartState => ({
    ...state,
    cart: null,
    error: null
  }))
);
