# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This repository demonstrates a comparison between **Classic NgRx Store** and **NgRx Signal Store** using a bookstore application. The project consists of:
- **Backend**: Spring Boot 3.3.3 REST API with H2 in-memory database (Java 21)
- **Frontend**: Angular 20.3.15 workspace with two applications running side-by-side
  - **store-ngrx** (port 4200): Fully implemented with classic NgRx pattern
  - **store-signals** (port 4300): Placeholder, ready for Signal Store implementation

## Common Commands

### Backend (Spring Boot)

Run the backend from project root:
```bash
cd backend
../mvnw spring-boot:run
```

Backend runs on `http://localhost:8080` with CORS enabled for ports 4200 and 4300.

H2 Console available at: `http://localhost:8080/h2-console`

### Frontend (Angular Workspace)

From the `frontend/` directory:

```bash
# Install dependencies (first time)
npm install

# Run classic NgRx app on port 4200
npm run start:ngrx

# Run Signal Store app on port 4300
npm run start:signals

# Build applications
npm run build:ngrx
npm run build:signals
```

Both apps proxy `/api/*` requests to `http://localhost:8080` via `frontend/proxy.conf.json`.

## Architecture

### Backend Architecture (Spring Boot)

**Technology Stack:**
- Java 21
- Spring Boot 3.3.3
- Spring Data JPA
- H2 Database (in-memory)
- Lombok for boilerplate reduction

**Package Structure:**
```
org.example.bookstore/
├── domain/          # JPA entities (Book, Cart, CartItem, Order, CartStatus)
├── repository/      # Spring Data JPA repositories
├── service/         # Business logic layer (BookService, CartService)
├── web/             # REST controllers (BookController, CartController, OrderController)
│   └── dto/         # Request/response DTOs
├── exception/       # Custom exceptions and GlobalExceptionHandler
└── config/          # Configuration (WebConfig for CORS)
```

**Key Domain Models:**
- **Book**: title, author, isbn (unique), price, stock, description
- **Cart**: status (OPEN/CHECKED_OUT), items (one-to-many CartItem)
- **CartItem**: book, quantity, unitPrice (snapshot), lineTotal (computed)
- **Order**: cart (one-to-one), totalAmount, createdAt

**REST API Endpoints:**
```
Books:
  GET    /api/books              # List all books
  GET    /api/books/{id}         # Get book by ID
  POST   /api/books              # Create book
  PUT    /api/books/{id}         # Update book
  DELETE /api/books/{id}         # Delete book

Carts:
  POST   /api/carts                        # Create new cart
  GET    /api/carts/{id}                   # Get cart details
  POST   /api/carts/{id}/items             # Add item to cart
  PUT    /api/carts/{id}/items/{itemId}    # Update cart item quantity
  DELETE /api/carts/{id}/items/{itemId}    # Remove item from cart
  POST   /api/carts/{id}/checkout          # Checkout cart (creates Order)

Orders:
  GET    /api/orders/{id}        # Get order by ID
```

**Business Logic Highlights:**
- `BookService` validates ISBN uniqueness on create/update
- `CartService.addItem()` merges with existing cart items if book already in cart
- `CartService.checkout()` validates stock, updates inventory, changes cart status to CHECKED_OUT, creates Order
- Cart must be in OPEN status for modifications
- All service methods are `@Transactional`

**Exception Handling:**
- `NotFoundException` → HTTP 404
- `BadRequestException` → HTTP 400 (business logic violations)
- `MethodArgumentNotValidException` → HTTP 400 (validation errors with field details)
- `GlobalExceptionHandler` provides standardized error responses with timestamp, status, error, message

### Frontend Architecture (Angular)

**Workspace Structure:**
```
frontend/
├── projects/
│   ├── store-ngrx/              # Classic NgRx Store (port 4200) - FULLY IMPLEMENTED
│   │   └── src/app/
│   │       ├── store/           # Global state (AppState interface)
│   │       ├── features/
│   │       │   ├── books/
│   │       │   │   ├── store/           # actions, reducer, effects, selectors, state
│   │       │   │   ├── services/        # BookService (HTTP client)
│   │       │   │   └── components/      # BookListComponent
│   │       │   └── cart/
│   │       │       ├── store/           # actions, reducer, effects, selectors, state
│   │       │       ├── services/        # CartService (HTTP client)
│   │       │       └── components/      # CartComponent
│   │       ├── models/          # Book, Cart, CartItem, Order interfaces
│   │       └── core/            # Error interceptor
│   └── store-signals/           # Signal Store (port 4300) - PLACEHOLDER
├── angular.json          # Angular workspace config
├── package.json          # Dependencies and scripts
└── proxy.conf.json       # Dev proxy to backend
```

**Current Status:**
- **`store-ngrx`**: Fully implemented bookstore with complete NgRx architecture
  - Feature-based state management (books and cart features)
  - Complete CRUD operations for books
  - Shopping cart with add/update/remove/checkout functionality
  - Error handling and loading states
  - OnPush change detection for performance
- **`store-signals`**: Basic placeholder, ready for Signal Store implementation

**Key Architectural Differences:**

| Aspect | Classic NgRx Store | NgRx Signal Store |
|--------|-------------------|-------------------|
| **State Container** | Single centralized state tree | Fine-grained signal stores |
| **Pattern** | Redux (Actions → Reducers → State) | Functional composition (signalStore) |
| **Reactivity** | RxJS Observables | Angular Signals (fine-grained) |
| **Side Effects** | Effects middleware | Methods or injectable effects |
| **Boilerplate** | High (actions, reducers, effects, selectors) | Low (signalStore composition) |
| **Change Detection** | Zone.js-based | Signal-based (more performant) |
| **Learning Curve** | Steeper | More intuitive for Angular devs |
| **Structure** | `actions.ts`, `reducers.ts`, `effects.ts`, `selectors.ts` | Single `*.store.ts` file |

**Implementation Pattern (Classic NgRx - IMPLEMENTED):**
```typescript
// Component → dispatch action → Effect → API call →
//   success/failure action → Reducer → new state →
//   Selector → Component (via Observable)

Example flow:
1. User clicks "Add to Cart" button
2. Component dispatches addToCart({ bookId, quantity })
3. Effect intercepts action, checks if cart exists
4. If no cart: creates cart, then adds item
5. If cart exists: directly adds item via API
6. On success: dispatches addItemSuccess({ cart })
7. Reducer updates state with new cart
8. Selectors recompute (selectCartItemCount, selectCartTotal, etc.)
9. Component template updates via async pipe
```

**Implementation Pattern (Signal Store - TODO):**
```typescript
// signal state → computed values → methods → view
// API calls → methods → signal updates
```

**Dependencies:**
- Angular 20.3.15
- RxJS 7.8.1
- TypeScript 5.9.3
- Node 18.13+, npm 9+
- @ngrx/store 21.0.1
- @ngrx/effects 21.0.1
- @ngrx/store-devtools 21.0.1

### store-ngrx Implementation Details

**Books Feature State:**
```typescript
interface BookState {
  books: Book[];           // All books from API
  selectedBook: Book | null;
  loading: boolean;
  error: string | null;
}
```

**Books Actions:**
- `loadBooks` / `loadBooksSuccess` / `loadBooksFailure`
- `loadBook` / `loadBookSuccess` / `loadBookFailure`
- `clearSelectedBook`

**Cart Feature State:**
```typescript
interface CartState {
  cart: Cart | null;      // Current cart with items
  loading: boolean;
  error: string | null;
}
```

**Cart Actions:**
- Component actions: `addToCart`, `updateCartItem`, `removeCartItem`, `checkoutCart`, `clearCart`
- API actions: `createCart`, `loadCart`, `addItemSuccess`, `updateItemSuccess`, `removeItemSuccess`, `checkoutSuccess` (with corresponding failure actions)

**Key Cart Effects Logic:**
- `addToCart$`: Checks if cart exists; creates cart if needed before adding item
- `updateCartItem$`: Gets current cart from store, updates item quantity via API
- `removeCartItem$`: Removes item from cart, updates state
- `checkoutCart$`: Creates order, marks cart as checked out

**Selectors:**
- Books: `selectAllBooks`, `selectSelectedBook`, `selectBooksLoading`, `selectBooksError`
- Cart: `selectCart`, `selectCartItems`, `selectCartTotal`, `selectCartItemCount`, `selectCartLoading`, `selectCartError`

**Components:**
- `BookListComponent`: Displays books, dispatches `addToCart` action on button click
- `CartComponent`: Displays cart items, handles +/- quantity, remove item, checkout, clear cart
- `AppComponent`: Main layout with tab navigation between Books and Cart views, displays cart item count badge

**Services:**
- `BookService`: HTTP client for `/api/books/*` endpoints
- `CartService`: HTTP client for `/api/carts/*` endpoints
- Error interceptor for consistent error handling

## Development Workflow

### Full Stack Development

1. Start backend: `cd backend && ../mvnw spring-boot:run`
2. Start frontend (in separate terminal): `cd frontend && npm run start:ngrx` or `npm run start:signals`
3. Access apps:
   - Classic NgRx: `http://localhost:4200`
   - Signal Store: `http://localhost:4300`
   - Backend API: `http://localhost:8080`
   - H2 Console: `http://localhost:8080/h2-console`

### Proxy Configuration

Both Angular apps use `frontend/proxy.conf.json` to proxy `/api/*` requests to `http://localhost:8080`. This avoids CORS issues during development. If you change the backend port, update the proxy configuration.

## Important Notes

- The backend uses an **H2 in-memory database** - all data is lost on restart
- CORS is configured to allow requests from `localhost:4200` and `localhost:4300`
- Both Angular apps use **standalone components** (no NgModules)
- The project is set up to demonstrate state management patterns side-by-side, not production deployment
- Cart checkout validates stock availability and updates inventory atomically in a transaction
