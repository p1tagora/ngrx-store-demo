import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cart, CartItem, Order } from '../models';

export interface AddItemRequest {
  bookId: number;
  quantity: number;
}

export interface UpdateItemRequest {
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = '/api/carts';

  constructor(private http: HttpClient) {}

  createCart(): Observable<Cart> {
    return this.http.post<Cart>(this.apiUrl, {});
  }

  getCart(id: number): Observable<Cart> {
    return this.http.get<Cart>(`${this.apiUrl}/${id}`);
  }

  addItem(cartId: number, request: AddItemRequest): Observable<Cart> {
    return this.http.post<Cart>(`${this.apiUrl}/${cartId}/items`, request);
  }

  updateItem(cartId: number, itemId: number, request: UpdateItemRequest): Observable<Cart> {
    return this.http.put<Cart>(`${this.apiUrl}/${cartId}/items/${itemId}`, request);
  }

  removeItem(cartId: number, itemId: number): Observable<Cart> {
    return this.http.delete<Cart>(`${this.apiUrl}/${cartId}/items/${itemId}`);
  }

  checkout(cartId: number): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/${cartId}/checkout`, {});
  }
}
