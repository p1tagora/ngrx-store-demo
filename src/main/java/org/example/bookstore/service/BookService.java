package org.example.bookstore.service;

import lombok.RequiredArgsConstructor;
import org.example.bookstore.domain.Book;
import org.example.bookstore.exception.BadRequestException;
import org.example.bookstore.exception.NotFoundException;
import org.example.bookstore.repository.BookRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class BookService {
    private final BookRepository bookRepository;

    public List<Book> findAll() { return bookRepository.findAll(); }

    public Book findById(Long id) {
        return bookRepository.findById(id).orElseThrow(() -> new NotFoundException("Book not found: " + id));
    }

    public Book create(Book book) {
        if (book.getId() != null) {
            throw new BadRequestException("Book id must be null when creating");
        }
        if (bookRepository.existsByIsbn(book.getIsbn())) {
            throw new BadRequestException("ISBN already exists: " + book.getIsbn());
        }
        return bookRepository.save(book);
    }

    public Book update(Long id, Book incoming) {
        Book existing = findById(id);
        if (!existing.getIsbn().equals(incoming.getIsbn()) && bookRepository.existsByIsbn(incoming.getIsbn())) {
            throw new BadRequestException("ISBN already exists: " + incoming.getIsbn());
        }
        existing.setTitle(incoming.getTitle());
        existing.setAuthor(incoming.getAuthor());
        existing.setIsbn(incoming.getIsbn());
        existing.setPrice(incoming.getPrice());
        existing.setStock(incoming.getStock());
        existing.setDescription(incoming.getDescription());
        return existing; // dirty checking will flush
    }

    public void delete(Long id) {
        if (!bookRepository.existsById(id)) {
            throw new NotFoundException("Book not found: " + id);
        }
        bookRepository.deleteById(id);
    }
}
