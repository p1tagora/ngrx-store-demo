import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { BooksStore } from '../../store/books.store';
import { CartStore } from '../../../cart/store/cart.store';

@Component({
  selector: 'app-book-list',
  standalone: true,
  templateUrl: './book-list.component.html',
  styleUrl: './book-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookListComponent implements OnInit {
  readonly booksStore = inject(BooksStore);
  readonly cartStore = inject(CartStore);

  ngOnInit(): void {
    this.booksStore.loadBooks();
  }

  addToCart(bookId: number): void {
    this.cartStore.addToCart({ bookId, quantity: 1 });
  }
}
