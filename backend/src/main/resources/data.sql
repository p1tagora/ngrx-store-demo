-- Initial book data for the bookstore
INSERT INTO books (id, title, author, isbn, price, stock, description) VALUES
(1, 'Clean Code', 'Robert C. Martin', '978-0132350884', 32.99, 15, 'A Handbook of Agile Software Craftsmanship'),
(2, 'Design Patterns', 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides', '978-0201633612', 44.99, 10, 'Elements of Reusable Object-Oriented Software'),
(3, 'The Pragmatic Programmer', 'David Thomas, Andrew Hunt', '978-0135957059', 39.99, 20, 'Your Journey to Mastery'),
(4, 'Refactoring', 'Martin Fowler', '978-0134757599', 47.99, 12, 'Improving the Design of Existing Code'),
(5, 'Domain-Driven Design', 'Eric Evans', '978-0321125215', 54.99, 8, 'Tackling Complexity in the Heart of Software'),
(6, 'Head First Design Patterns', 'Eric Freeman, Elisabeth Robson', '978-0596007126', 34.99, 18, 'A Brain-Friendly Guide'),
(7, 'Effective Java', 'Joshua Bloch', '978-0134685991', 45.99, 14, 'Programming Language Guide'),
(8, 'You Don''t Know JS', 'Kyle Simpson', '978-1491924464', 29.99, 25, 'Scope & Closures');

-- Explicit IDs above don't advance the identity sequence; move it past the seeded rows
ALTER TABLE books ALTER COLUMN id RESTART WITH 9;
