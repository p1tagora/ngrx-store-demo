# NgRx Store Demo

This repository demonstrates the comparison between **Classic NgRx Store** and **NgRx Signal Store** using a bookstore application. It consists of a Spring Boot REST API backend and two Angular frontend applications.

## Project Status

- **Backend**: Spring Boot 3.3.3 with H2 in-memory database - **READY**
- **store-ngrx** (Classic NgRx): **FULLY IMPLEMENTED** - Complete bookstore with state management
- **store-signals** (Signal Store): **PLACEHOLDER** - Ready for implementation

## Structure
```
ngrx-store-demo/
├─ backend/                            # Spring Boot 3.3.3 REST API (Java 21)
│  └─ src/main/java/org/example/bookstore/
│     ├─ domain/                       # Book, Cart, CartItem, Order entities
│     ├─ repository/                   # Spring Data JPA repositories
│     ├─ service/                      # Business logic
│     └─ web/                          # REST controllers
├─ frontend/                           # Angular 20.3.15 workspace
│  ├─ projects/
│  │  ├─ store-ngrx/                   # Classic NgRx Store (port 4200) ✅ IMPLEMENTED
│  │  │  └─ src/app/
│  │  │     ├─ features/books/         # Books feature (store, service, components)
│  │  │     ├─ features/cart/          # Cart feature (store, service, components)
│  │  │     ├─ models/                 # TypeScript interfaces
│  │  │     └─ store/                  # Global AppState
│  │  └─ store-signals/                # Signal Store (port 4300) 📝 PLACEHOLDER
│  └─ proxy.conf.json                  # Dev proxy to backend
└─ README.md
```

## Prerequisites
- **Java 21** (required by Spring Boot 3.3.3)
- **Node.js 18.13+** and **npm 9+**

## NgRx Architecture Overview (store-ngrx)

The classic NgRx Store follows the Redux pattern:

```
Component → Action → Effect → API Call →
  Success/Failure Action → Reducer → New State →
  Selector → Component (via Observable)
```

**Example: Adding a book to cart**
1. User clicks "Add to Cart" button
2. Component dispatches `addToCart({ bookId, quantity })` action
3. `CartEffects` intercepts the action
4. Effect checks if cart exists in state
5. If no cart exists: calls API to create cart, then adds item
6. If cart exists: directly calls API to add item
7. On API success: dispatches `addItemSuccess({ cart })` action
8. `CartReducer` handles the success action and updates state
9. Selectors like `selectCartItemCount` recompute automatically
10. Component template updates via `async` pipe

**Key Benefits:**
- Predictable state changes (only via actions + reducers)
- Time-travel debugging with Redux DevTools
- Side effects isolated in Effects
- Easy testing (actions and reducers are pure functions)

## Backend (Spring Boot)
From project root, run the backend using the module in `backend/`:
```
# Run with Maven wrapper
cd backend
../mvnw spring-boot:run || mvn spring-boot:run
```
Or directly with Maven if installed:
```
cd backend
mvn spring-boot:run
```

CORS is enabled for the Angular dev servers on ports 4200 and 4300 for paths under `/api/**`.

## Frontends (Angular workspace)
From the `frontend/` folder, install dependencies once:
```
cd frontend
npm install
```

Run each app on separate ports:
```
# Classic NgRx app on http://localhost:4200
npm run start:ngrx

# Signals app on http://localhost:4300
npm run start:signals
```

### Dev proxy
Both apps use the same proxy (`frontend/proxy.conf.json`) so API calls to `/api/*` are forwarded to `http://localhost:8080` (the Spring Boot backend). This avoids CORS issues in development.

## Features

### Backend API
- **Books**: CRUD operations, stock management
- **Cart**: Create cart, add/update/remove items, automatic item merging
- **Orders**: Checkout validation, inventory updates, order creation
- **H2 Console**: Available at `http://localhost:8080/h2-console`

### store-ngrx (Fully Implemented)
Classic NgRx Store implementation with:
- **Feature-based architecture**: Separate store slices for books and cart
- **Complete NgRx pattern**: Actions, Reducers, Effects, Selectors
- **Books feature**:
  - Load and display all books
  - View book details
  - Loading and error states
- **Cart feature**:
  - Add books to cart
  - Update item quantities (+/-)
  - Remove items from cart
  - Real-time cart total and item count
  - Checkout with order creation
  - Cart persistence across page reloads
- **UI**: Tab-based navigation, cart badge with item count
- **Performance**: OnPush change detection strategy
- **DevTools**: Redux DevTools integration for time-travel debugging

### store-signals (Placeholder)
Ready for NgRx Signal Store implementation with the same features.

## Technical Details

### Backend Tech Stack
- Spring Boot 3.3.3
- Spring Data JPA
- H2 Database (in-memory)
- Lombok
- Bean Validation

### Frontend Tech Stack (store-ngrx)
- Angular 20.3.15
- @ngrx/store 21.0.1
- @ngrx/effects 21.0.1
- @ngrx/store-devtools 21.0.1
- RxJS 7.8.1
- TypeScript 5.9.3
- Standalone components (no NgModules)

### Notes
- If you change the backend port, update `frontend/proxy.conf.json` accordingly.
- If you see CORS errors, ensure the backend is running and that you're calling `/api/...` paths from the frontends.
- The H2 database is **in-memory** - all data is lost when the backend restarts.
- Both Angular apps use **standalone components** architecture (no NgModules).
