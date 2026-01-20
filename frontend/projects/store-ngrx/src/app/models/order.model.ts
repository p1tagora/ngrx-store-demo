import { Cart } from './cart.model';

export interface Order {
  id: number;
  cart: Cart;
  totalAmount: number;
  createdAt: string;
}
