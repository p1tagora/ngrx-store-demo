package org.example.bookstore.repository;

import org.example.bookstore.domain.Cart;
import org.example.bookstore.domain.CartStatus;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartRepository extends JpaRepository<Cart, Long> {
    long countByStatus(CartStatus status);
}
