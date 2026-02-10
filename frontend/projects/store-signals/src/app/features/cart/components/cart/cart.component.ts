import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CartStore } from '../../store/cart.store';

@Component({
  selector: 'app-cart',
  standalone: true,
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartComponent {
  readonly cartStore = inject(CartStore);

  increaseQuantity(itemId: number, currentQuantity: number): void {
    this.cartStore.updateCartItem({ itemId, quantity: currentQuantity + 1 });
  }

  decreaseQuantity(itemId: number, currentQuantity: number): void {
    if (currentQuantity > 1) {
      this.cartStore.updateCartItem({ itemId, quantity: currentQuantity - 1 });
    } else {
      this.removeItem(itemId);
    }
  }

  removeItem(itemId: number): void {
    this.cartStore.removeCartItem({ itemId });
  }

  checkout(): void {
    this.cartStore.checkout();
  }

  clearCart(): void {
    this.cartStore.clearCart();
  }
}
