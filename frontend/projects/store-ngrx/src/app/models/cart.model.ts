import { Book } from './book.model';

export enum CartStatus {
  OPEN = 'OPEN',
  CHECKED_OUT = 'CHECKED_OUT'
}

export interface CartItem {
  id: number;
  book: Book;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Cart {
  id: number;
  status: CartStatus;
  items: CartItem[];
}
