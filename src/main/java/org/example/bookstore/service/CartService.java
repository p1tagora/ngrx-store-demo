package org.example.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.example.bookstore.domain.*;
import org.example.bookstore.exception.BadRequestException;
import org.example.bookstore.exception.NotFoundException;
import org.example.bookstore.repository.BookRepository;
import org.example.bookstore.repository.CartItemRepository;
import org.example.bookstore.repository.CartRepository;
import org.example.bookstore.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@Transactional
@RequiredArgsConstructor
public class CartService {
    private final CartRepository cartRepository;
    private final BookRepository bookRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;

    public Cart createCart() {
        return cartRepository.save(new Cart());
    }

    public Cart getCart(Long id) {
        return cartRepository.findById(id).orElseThrow(() -> new NotFoundException("Cart not found: " + id));
    }

    private void ensureOpen(Cart cart) {
        if (cart.getStatus() != CartStatus.OPEN) {
            throw new BadRequestException("Cart is not open");
        }
    }

    public Cart addItem(Long cartId, Long bookId, int quantity) {
        if (quantity < 1) throw new BadRequestException("Quantity must be at least 1");
        Cart cart = getCart(cartId);
        ensureOpen(cart);
        Book book = bookRepository.findById(bookId).orElseThrow(() -> new NotFoundException("Book not found: " + bookId));
        if (book.getStock() < quantity) {
            throw new BadRequestException("Insufficient stock for book: " + book.getTitle());
        }
        // Try to find existing item
        CartItem item = cart.getItems().stream().filter(ci -> ci.getBook().getId().equals(bookId)).findFirst().orElse(null);
        if (item == null) {
            item = new CartItem();
            item.setCart(cart);
            item.setBook(book);
            item.setQuantity(quantity);
            item.setUnitPrice(book.getPrice());
            cart.getItems().add(item);
        } else {
            item.setQuantity(item.getQuantity() + quantity);
        }
        return cart;
    }

    public Cart updateItem(Long cartId, Long itemId, int quantity) {
        if (quantity < 1) throw new BadRequestException("Quantity must be at least 1");
        Cart cart = getCart(cartId);
        ensureOpen(cart);
        CartItem item = cart.getItems().stream().filter(ci -> ci.getId().equals(itemId)).findFirst()
                .orElseThrow(() -> new NotFoundException("Item not found in cart: " + itemId));
        Book book = item.getBook();
        if (book.getStock() < quantity) {
            throw new BadRequestException("Insufficient stock for book: " + book.getTitle());
        }
        item.setQuantity(quantity);
        return cart;
    }

    public Cart removeItem(Long cartId, Long itemId) {
        Cart cart = getCart(cartId);
        ensureOpen(cart);
        cart.getItems().removeIf(ci -> ci.getId().equals(itemId));
        return cart;
    }

    public Order checkout(Long cartId) {
        Cart cart = getCart(cartId);
        ensureOpen(cart);
        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cart is empty");
        }
        // Adjust stock
        for (CartItem ci : cart.getItems()) {
            Book b = ci.getBook();
            int remaining = b.getStock() - ci.getQuantity();
            if (remaining < 0) {
                throw new BadRequestException("Insufficient stock during checkout for book: " + b.getTitle());
            }
            b.setStock(remaining);
        }
        cart.setStatus(CartStatus.CHECKED_OUT);
        // Calculate total
        BigDecimal total = cart.getItems().stream().map(CartItem::getLineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        Order order = new Order();
        order.setCart(cart);
        order.setTotalAmount(total);
        return orderRepository.save(order);
    }
}
