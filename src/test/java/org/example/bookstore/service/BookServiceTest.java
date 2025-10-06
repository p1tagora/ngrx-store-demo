package org.example.bookstore.service;

import org.example.bookstore.domain.Book;
import org.example.bookstore.exception.BadRequestException;
import org.example.bookstore.exception.NotFoundException;
import org.example.bookstore.repository.BookRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class BookServiceTest {

    private BookRepository bookRepository;
    private BookService bookService;

    @BeforeEach
    void setUp() {
        bookRepository = Mockito.mock(BookRepository.class);
        bookService = new BookService(bookRepository);
    }

    @Test
    void findById_notFound_throws() {
        when(bookRepository.findById(1L)).thenReturn(Optional.empty());
        assertThrows(NotFoundException.class, () -> bookService.findById(1L));
    }

    @Test
    void create_withId_throwsBadRequest() {
        Book b = Book.builder().id(99L).title("T").author("A").isbn("X").price(BigDecimal.TEN).stock(1).build();
        assertThrows(BadRequestException.class, () -> bookService.create(b));
    }

    @Test
    void create_duplicateIsbn_throwsBadRequest() {
        Book b = Book.builder().title("T").author("A").isbn("X").price(BigDecimal.TEN).stock(1).build();
        when(bookRepository.existsByIsbn("X")).thenReturn(true);
        assertThrows(BadRequestException.class, () -> bookService.create(b));
    }

    @Test
    void update_isbnConflict_throws() {
        Book existing = Book.builder().id(1L).title("T").author("A").isbn("X").price(BigDecimal.TEN).stock(1).build();
        Book incoming = Book.builder().title("T2").author("A2").isbn("Y").price(BigDecimal.ONE).stock(2).build();
        when(bookRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(bookRepository.existsByIsbn("Y")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> bookService.update(1L, incoming));
    }

    @Test
    void delete_notFound_throws() {
        when(bookRepository.existsById(1L)).thenReturn(false);
        assertThrows(NotFoundException.class, () -> bookService.delete(1L));
    }
}
