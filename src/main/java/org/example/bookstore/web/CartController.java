package org.example.bookstore.web;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.bookstore.domain.Cart;
import org.example.bookstore.domain.Order;
import org.example.bookstore.service.CartService;
import org.example.bookstore.web.dto.AddCartItemRequest;
import org.example.bookstore.web.dto.UpdateCartItemRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/carts")
@RequiredArgsConstructor
public class CartController {
    private final CartService cartService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Cart createCart() {
        return cartService.createCart();
    }

    @GetMapping("/{id}")
    public Cart getCart(@PathVariable Long id) {
        return cartService.getCart(id);
    }

    @PostMapping("/{id}/items")
    public Cart addItem(@PathVariable Long id, @Valid @RequestBody AddCartItemRequest req) {
        return cartService.addItem(id, req.getBookId(), req.getQuantity());
    }

    @PutMapping("/{id}/items/{itemId}")
    public Cart updateItem(@PathVariable Long id, @PathVariable Long itemId, @Valid @RequestBody UpdateCartItemRequest req) {
        return cartService.updateItem(id, itemId, req.getQuantity());
    }

    @DeleteMapping("/{id}/items/{itemId}")
    public Cart removeItem(@PathVariable Long id, @PathVariable Long itemId) {
        return cartService.removeItem(id, itemId);
    }

    @PostMapping("/{id}/checkout")
    public Order checkout(@PathVariable Long id) {
        return cartService.checkout(id);
    }
}
