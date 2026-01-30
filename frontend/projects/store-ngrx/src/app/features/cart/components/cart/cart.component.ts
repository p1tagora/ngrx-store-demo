import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Cart, CartItem } from '../../../../models';
import * as CartActions from '../../store/cart.actions';
import {
  selectCart,
  selectCartItems,
  selectCartTotal,
  selectCartItemCount,
  selectCartLoading,
  selectCartError
} from '../../store/cart.selectors';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [AsyncPipe],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartComponent {
  private readonly store = inject(Store);

  readonly cart$: Observable<Cart | null> = this.store.select(selectCart);
  readonly cartItems$: Observable<CartItem[]> = this.store.select(selectCartItems);
  readonly cartTotal$: Observable<number> = this.store.select(selectCartTotal);
  readonly cartItemCount$: Observable<number> = this.store.select(selectCartItemCount);
  readonly loading$: Observable<boolean> = this.store.select(selectCartLoading);
  readonly error$: Observable<string | null> = this.store.select(selectCartError);

  increaseQuantity(itemId: number, currentQuantity: number): void {
    this.store.dispatch(CartActions.updateCartItem({
      itemId,
      quantity: currentQuantity + 1
    }));
  }

  decreaseQuantity(itemId: number, currentQuantity: number): void {
    if (currentQuantity > 1) {
      this.store.dispatch(CartActions.updateCartItem({
        itemId,
        quantity: currentQuantity - 1
      }));
    } else {
      this.removeItem(itemId);
    }
  }

  removeItem(itemId: number): void {
    this.store.dispatch(CartActions.removeCartItem({ itemId }));
  }

  checkout(): void {
    this.store.dispatch(CartActions.checkoutCart());
  }

  clearCart(): void {
    this.store.dispatch(CartActions.clearCart());
  }
}
