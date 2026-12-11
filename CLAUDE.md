# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This repository demonstrates a comparison between **Classic NgRx Store** and **NgRx Signal Store** using a bookstore application. The project consists of:
- **Backend**: Spring Boot 3.3.3 REST API with H2 in-memory database (Java 21)
- **Frontend**: Angular 20.3.15 workspace with two applications running side-by-side
  - **store-ngrx** (port 4200): Classic NgRx pattern (actions/reducers/effects/selectors)
  - **store-signals** (port 4300): NgRx Signal Store pattern (`signalStore()` composition)
- **Docs**: `README.md` (user-facing overview) and `presentation.md` (slides on Redux, NgRx Store and Signal Store)

Both apps implement the same features: browse books, add to cart, change quantity, remove items, clear cart, checkout.

## Common Commands

### Backend (Spring Boot)

There is **no Maven wrapper** (`mvnw`) in the repo — use a locally installed `mvn`.

```bash
cd backend
mvn spring-boot:run
```

**JDK 21 is required.** Lombok 1.18.30 (pinned in `pom.xml`) fails to compile on newer JDKs (e.g. JDK 25 fails with `ExceptionInInitializerError: com.sun.tools.javac.code.TypeTag :: UNKNOWN`). If the default `java` is newer, point Maven at a JDK 21:
```bash
JAVA_HOME=$(/usr/libexec/java_home -v 21) mvn spring-boot:run   # macOS
```

Backend runs on `http://localhost:8080`. CORS allows the origins in `app.cors.allowed-origins` (default `http://localhost:4200,http://localhost:4300`; override with the `APP_CORS_ALLOWED_ORIGINS` env var). Health probes: `/actuator/health/liveness`, `/actuator/health/readiness`.

H2 Console available at: `http://localhost:8080/h2-console` (JDBC URL `jdbc:h2:mem:bookstore`, user `sa`, empty password).

#### Backend tests

```bash
cd backend
mvn test                          # runs only *Test classes (BookServiceTest)
mvn test -Dtest='*Test,*IT'       # also runs the *IT integration tests
mvn test -Dtest=CartControllerIT  # single test class
```

- `BookServiceTest` — unit test with a mocked `BookRepository`
- `BookControllerIT`, `CartControllerIT` — `@SpringBootTest` + MockMvc integration tests of the REST flows
- `CorsIT` — allowed/rejected origins and preflight, with `app.cors.allowed-origins` overridden
- `ErrorHandlingIT` — 404/405 status mapping and the Actuator liveness/readiness probes

There is no Failsafe plugin configured, so `*IT` classes are **not** picked up by a plain `mvn test`/`mvn verify`. Every `*IT` class is annotated `@AutoConfigureTestDatabase`, so each Spring test context gets its own embedded H2 (the shared `jdbc:h2:mem:bookstore;DB_CLOSE_DELAY=-1` would otherwise survive across contexts and `data.sql` would hit duplicate keys). Keep that annotation on new `@SpringBootTest` classes. Data is seeded, so don't assume an empty `books` table or fixed list positions.

### Frontend (Angular Workspace)

From the `frontend/` directory:

```bash
# Install dependencies (first time) — --legacy-peer-deps is required, see below
npm install --legacy-peer-deps

# Run classic NgRx app on port 4200
npm run start:ngrx

# Run Signal Store app on port 4300
npm run start:signals

# Build applications (output: frontend/dist/<app>/browser)
npm run build:ngrx
npm run build:signals
```

`angular.json` defines `production` (default for `ng build`: optimized, hashed file names, budgets) and `development` (default for `ng serve`: no optimization, source maps) configurations for both apps.

No test runner or linter is configured for the frontend (no `test`/`lint` targets in `angular.json`).

Both apps proxy `/api/*` requests to `http://localhost:8080` via `frontend/proxy.conf.json`.

**Node version:** `^20.19.0 || ^22.12.0 || >=24.0.0` (Angular 20's requirement, mirrored in `package.json` `engines`); npm 9+.

### Docker

Three images, one per component. Deployment target is Kubernetes via Argo CD; images are published to AWS ECR (`533267212281.dkr.ecr.eu-central-2.amazonaws.com/argocd-demo-app/<name>`).

| Image | Dockerfile | Port | Runtime |
|-------|-----------|------|---------|
| `bookstore-backend` | `backend/Dockerfile` | 8080 | JRE 21 alpine, uid 10001, layered Spring Boot jar |
| `bookstore-frontend-ngrx` | `frontend/Dockerfile` (`--build-arg APP=store-ngrx`) | 8080 | `nginxinc/nginx-unprivileged`, uid 101 |
| `bookstore-frontend-signal` | `frontend/Dockerfile` (`--build-arg APP=store-signals`) | 8080 | `nginxinc/nginx-unprivileged`, uid 101 |

```bash
# Local stack (http://localhost:4200, :4300, :8080) — rebuild after any source change
docker compose up -d --build

# Multi-arch build + push (build stages use $BUILDPLATFORM, only runtime layers are per-arch)
REGISTRY=533267212281.dkr.ecr.eu-central-2.amazonaws.com/argocd-demo-app
TAG=$(git rev-parse --short HEAD)
docker buildx build --platform linux/amd64,linux/arm64 -t $REGISTRY/bookstore-backend:$TAG --push backend
docker buildx build --platform linux/amd64,linux/arm64 --build-arg APP=store-ngrx    -t $REGISTRY/bookstore-frontend-ngrx:$TAG   --push frontend
docker buildx build --platform linux/amd64,linux/arm64 --build-arg APP=store-signals -t $REGISTRY/bookstore-frontend-signal:$TAG --push frontend
```

Runtime configuration (env vars):
- Backend: `APP_CORS_ALLOWED_ORIGINS` — public URLs of the frontends, exactly as shown in the browser (scheme + host + port, no trailing slash). The browser's `Origin` header is forwarded unchanged and checked against this list.
- Frontends: `BACKEND_URL` (default `http://backend:8080`) — nginx proxies `/api/` there; set it to the backend's Kubernetes Service. Rendered into `/etc/nginx/conf.d/default.conf` by the nginx entrypoint (envsubst) at startup.

Probes: backend `/actuator/health/liveness` and `/actuator/health/readiness`; frontends `/healthz`.

`docker-compose.yml` is for local testing only. Backend tests are not run during the image build (`-DskipTests`); run them before building.

## Architecture

### Backend Architecture (Spring Boot)

**Technology Stack:**
- Java 21
- Spring Boot 3.3.3 (web, data-jpa, validation, actuator)
- H2 Database (in-memory, `ddl-auto=update`, seeded from `data.sql`)
- Lombok 1.18.30

**Package Structure:**
```
org.example.bookstore/
├── domain/          # JPA entities (Book, Cart, CartItem, Order, CartStatus)
├── repository/      # Spring Data JPA repositories (Book, Cart, CartItem, Order)
├── service/         # Business logic layer (BookService, CartService)
├── web/             # REST controllers (BookController, CartController, OrderController)
│   └── dto/         # Request DTOs only (AddCartItemRequest, UpdateCartItemRequest)
├── exception/       # NotFoundException, BadRequestException, GlobalExceptionHandler
└── config/          # WebConfig (CORS from app.cors.allowed-origins)
```

Controllers return JPA entities directly (no response DTOs). `BookController` also accepts the `Book` entity as its request body. `OrderController` uses `OrderRepository` directly (no service).

**Key Domain Models:**
- **Book**: title, author, isbn (unique), price, stock, description, createdAt, updatedAt
- **Cart**: status (OPEN/CHECKED_OUT), items (one-to-many CartItem, `@JsonManagedReference`), createdAt, updatedAt
- **CartItem**: book (eager), quantity, unitPrice (price snapshot at add time), lineTotal (`@Transient` computed getter)
- **Order**: cart (one-to-one), totalAmount, createdAt

**Seed data:** `backend/src/main/resources/data.sql` inserts 8 books (IDs 1–8) on startup, then restarts the `books.id` identity at 9 (explicit IDs don't advance it). Keep that `ALTER TABLE ... RESTART WITH` in sync if you add seed rows.

**REST API Endpoints:**
```
Books:
  GET    /api/books              # List all books
  GET    /api/books/{id}         # Get book by ID
  POST   /api/books              # Create book (201)
  PUT    /api/books/{id}         # Update book
  DELETE /api/books/{id}         # Delete book (204)

Carts:
  POST   /api/carts                        # Create new cart (201)
  GET    /api/carts/{id}                   # Get cart details
  POST   /api/carts/{id}/items             # Add item { bookId, quantity }
  PUT    /api/carts/{id}/items/{itemId}    # Update item quantity { quantity }
  DELETE /api/carts/{id}/items/{itemId}    # Remove item from cart
  POST   /api/carts/{id}/checkout          # Checkout cart (returns Order)

Orders:
  GET    /api/orders/{id}        # Get order by ID
```

All cart mutation endpoints return the updated `Cart`.

**Business Logic Highlights:**
- `BookService` rejects a non-null id on create and validates ISBN uniqueness on create/update
- `CartService.addItem()` checks stock and merges into the existing cart item if the book is already in the cart
- `CartService.updateItem()` checks stock against the new quantity (quantity must be ≥ 1)
- `CartService.checkout()` rejects empty carts, validates and decrements stock, sets cart status to CHECKED_OUT, creates an Order with the summed total
- Cart must be in OPEN status for modifications
- Both services are annotated `@Transactional` at class level

**Exception Handling (`GlobalExceptionHandler`):**
- `NotFoundException` → HTTP 404
- `BadRequestException` → HTTP 400 (business logic violations)
- `MethodArgumentNotValidException` → HTTP 400 with an `errors` map of field → message
- Spring MVC exceptions implementing `ErrorResponse` (e.g. `NoResourceFoundException` 404, 405, 415) → their own status
- Any other `Exception` → HTTP 500
- Response body: `timestamp`, `status`, `error`, `message`

### Frontend Architecture (Angular)

**Workspace Structure:**
```
frontend/
├── projects/
│   ├── store-ngrx/              # Classic NgRx Store (port 4200)
│   │   └── src/app/
│   │       ├── app.routes.ts    # /books, /cart, '' → /books
│   │       ├── store/           # AppState interface + cross-feature selectors (app.selectors.ts)
│   │       ├── features/
│   │       │   ├── books/
│   │       │   │   ├── store/           # books.state/actions/reducer/effects/selectors.ts
│   │       │   │   ├── services/        # BookService (HTTP client)
│   │       │   │   └── components/      # BookListComponent
│   │       │   └── cart/
│   │       │       ├── store/           # cart.state/actions/reducer/effects/selectors.ts
│   │       │       ├── services/        # CartService (HTTP client)
│   │       │       └── components/      # CartComponent
│   │       ├── models/          # Book, Cart, CartItem, CartStatus, Order
│   │       └── core/            # errorInterceptor
│   └── store-signals/           # Signal Store (port 4300)
│       └── src/app/
│           ├── app.routes.ts    # same routes as store-ngrx
│           ├── features/
│           │   ├── books/
│           │   │   ├── store/           # books.store.ts (single signalStore file)
│           │   │   ├── services/        # BookService (HTTP client)
│           │   │   └── components/      # BookListComponent
│           │   └── cart/
│           │       ├── store/           # cart.store.ts (single signalStore file)
│           │       ├── services/        # CartService (HTTP client)
│           │       └── components/      # CartComponent
│           ├── models/          # identical to store-ngrx models
│           └── core/            # identical errorInterceptor
├── angular.json          # Workspace config (@angular/build builders, zone.js polyfill)
├── package.json          # Dependencies and scripts
└── proxy.conf.json       # Dev proxy to backend
```

Each feature folder has an `index.ts` barrel. `models/`, `core/` and the HTTP services are duplicated (identical) in both apps; there is no shared library.

**Shared characteristics of both apps:**
- Standalone components, `ChangeDetectionStrategy.OnPush`, new control flow (`@if`/`@for`)
- Router-based navigation between `/books` and `/cart`, with a cart item count badge in `AppComponent`
- Books list shows stock adjusted by the quantities already in the cart; "Add to Cart" is disabled at 0
- `BookListComponent.ngOnInit` reloads books each time the route activates
- Decreasing a quantity of 1 removes the item; "Clear cart" only resets client state (no API call)
- The UI is read-only for books: `BookService.createBook/updateBook/deleteBook` exist but are not used by any store or component
- `errorInterceptor` only logs HTTP errors to the console and rethrows; error messages are extracted in effects/store methods
- Both apps still use **zone.js** (not zoneless)

**Key Architectural Differences:**

| Aspect | Classic NgRx Store | NgRx Signal Store |
|--------|-------------------|-------------------|
| **State Container** | Single centralized state tree | Fine-grained signal stores (`providedIn: 'root'`) |
| **Pattern** | Redux (Actions → Reducers → State) | Functional composition (`signalStore`) |
| **Reactivity** | RxJS Observables + `AsyncPipe` | Angular Signals read in templates |
| **Side Effects** | Effects classes | `rxMethod` inside `withMethods` |
| **Boilerplate** | High (actions, reducers, effects, selectors) | Low (one store file per feature) |
| **Cross-feature logic** | Selector in app-level `store/app.selectors.ts` | `BooksStore` injects `CartStore` in `withComputed` |
| **Bootstrap** | `provideStore`, `provideEffects`, `provideStoreDevtools` | Only `provideRouter` + `provideHttpClient` |
| **Change Detection** | zone.js + OnPush | zone.js + OnPush (signals mark components dirty precisely) |
| **Structure** | `*.actions.ts`, `*.reducer.ts`, `*.effects.ts`, `*.selectors.ts`, `*.state.ts` | Single `*.store.ts` file |

**Implementation Pattern (Classic NgRx):**
```typescript
// Component → dispatch action → Effect → API call →
//   success/failure action → Reducer → new state →
//   Selector → Component (via Observable)

Example flow:
1. User clicks "Add to Cart" button
2. Component dispatches addToCart({ bookId, quantity })
3. Reducer sets loading: true; effect reads current cart via withLatestFrom(selectCart)
4. If no cart: CartService.createCart() then addItem() inline (no createCart action dispatched)
5. If cart exists: directly adds item via API
6. On success: dispatches addItemSuccess({ cart })
7. Reducer updates state with new cart
8. Selectors recompute (selectCartItemCount, selectCartTotal, selectBooksWithAvailableStock)
9. Component template updates via async pipe
```

**Implementation Pattern (Signal Store):**
```typescript
// signalStore → withState → withComputed → withMethods → Component
// Methods use rxMethod + patchState (no actions, no reducers, no effects files)

Example flow:
1. User clicks "Add to Cart" button
2. Component calls cartStore.addToCart({ bookId, quantity })
3. rxMethod sets loading, reads current cart via store.cart()
4. If no cart: creates cart via API, then adds item
5. If cart exists: directly adds item via API
6. On success: patchState(store, { cart: updatedCart, loading: false })
7. Computed signals recompute (cartItemCount, cartTotal, booksWithAvailableStock)
8. Component template updates automatically via signal reads
```

**Dependencies (installed versions):**
- Angular 20.3.15 (`@angular/cli` 20.3.13, `@angular/build` ^20.3.13)
- RxJS 7.8.1
- TypeScript 5.9.3
- zone.js 0.15.1
- @ngrx/store, @ngrx/effects, @ngrx/store-devtools 21.0.1
- @ngrx/signals 20.1.0

**Peer dependency mismatch:** the @ngrx 21.x packages declare a peer dependency on Angular ^21 while the project uses Angular 20, so `npm install` needs `--legacy-peer-deps`. `@ngrx/signals` is kept at 20.1.0, which supports Angular ^20.

### store-ngrx Implementation Details

**Root state** (`main.ts`): `provideStore({ books: booksReducer, cart: cartReducer })`, `provideEffects([BooksEffects, CartEffects])`, `provideStoreDevtools({ maxAge: 25, ... })`.

**Books Feature State:**
```typescript
interface BookState {
  books: Book[];
  selectedBook: Book | null;
  loading: boolean;
  error: string | null;
}
```

**Books Actions:**
- `loadBooks` / `loadBooksSuccess` / `loadBooksFailure`
- `loadBook` / `loadBookSuccess` / `loadBookFailure` (defined with effect + reducer, not dispatched by any component)
- `clearSelectedBook` (not dispatched by any component)

**Books Effects:**
- `loadBooks$`, `loadBook$`: call `BookService`, map to success/failure
- `reloadBooksOnCheckout$`: on `checkoutSuccess`, dispatches `loadBooks` to refresh stock

**Cart Feature State:**
```typescript
interface CartState {
  cart: Cart | null;
  loading: boolean;
  error: string | null;
}
```

**Cart Actions:**
- Component actions (`[Cart]`): `addToCart`, `updateCartItem`, `removeCartItem`, `checkoutCart`, `clearCart`
- API actions (`[Cart API]`): `addItemSuccess/Failure`, `updateItemSuccess/Failure`, `removeItemSuccess/Failure`, `checkoutSuccess/Failure`
- Also defined but never dispatched: `createCart/Success`, `loadCart/Success/Failure` (`createCartFailure` is dispatched when inline cart creation fails; `loadCart$` effect exists but nothing triggers it)

**Cart Effects** (all read the current cart via `withLatestFrom(store.select(selectCart))`):
- `addToCart$`: creates the cart first if none exists, then adds the item
- `updateCartItem$`, `removeCartItem$`: skip if no cart, else call the API
- `checkoutCart$`: calls checkout; the reducer sets `cart: null` on `checkoutSuccess`
- `loadCart$`: loads a cart by ID

**Selectors:**
- Books: `selectBooksState`, `selectAllBooks`, `selectSelectedBook`, `selectBooksLoading`, `selectBooksError`
- Cart: `selectCartState`, `selectCart`, `selectCartItems`, `selectCartTotal`, `selectCartItemCount`, `selectCartLoading`, `selectCartError`
- App-level (`store/app.selectors.ts`): `selectBooksWithAvailableStock` (books with stock minus cart quantities)

**Components:**
- `BookListComponent`: dispatches `loadBooks` on init, renders `selectBooksWithAvailableStock`, dispatches `addToCart`
- `CartComponent`: displays cart items, +/- quantity, remove item, checkout, clear cart
- `AppComponent`: header, router tabs (Books / Cart), cart item count badge via `selectCartItemCount`

**Services:**
- `BookService`: HTTP client for `/api/books/*` (get list/one, create, update, delete)
- `CartService`: HTTP client for `/api/carts/*` (create, get, addItem, updateItem, removeItem, checkout)

### store-signals Implementation Details

**Books Signal Store (`features/books/store/books.store.ts`):**
```typescript
// Single file replaces: books.state.ts, books.actions.ts, books.reducer.ts,
//                        books.effects.ts, books.selectors.ts
export const BooksStore = signalStore(
  { providedIn: 'root' },
  withState(initialBookState),  // { books: [], selectedBook: null, loading: false, error: null }
  withComputed((store) => {
    const cartStore = inject(CartStore);  // Cross-store dependency
    return {
      booksWithAvailableStock: computed(() => /* adjusts stock by cart quantities */)
    };
  }),
  withMethods((store) => ({
    loadBooks: rxMethod<void>(pipe(tap(/* loading */), switchMap(() => bookService.getBooks()...))),
    loadBook: rxMethod<number>(pipe(tap(/* loading */), switchMap((id) => bookService.getBook(id)...))),
    clearSelectedBook(): void { patchState(store, { selectedBook: null }); }
  }))
);
```

**Cart Signal Store (`features/cart/store/cart.store.ts`):**
```typescript
export const CartStore = signalStore(
  { providedIn: 'root' },
  withState(initialCartState),  // { cart: null, loading: false, error: null }
  withComputed((store) => ({
    cartItems: computed(() => store.cart()?.items ?? []),
    cartItemCount: computed(() => /* sum of item quantities */),
    cartTotal: computed(() => /* sum of item lineTotals */)
  })),
  withMethods((store) => ({
    addToCart: rxMethod<{ bookId: number; quantity: number }>(/* creates cart if needed, then adds item */),
    updateCartItem: rxMethod<{ itemId: number; quantity: number }>(...),
    removeCartItem: rxMethod<{ itemId: number }>(...),
    checkout: rxMethod<void>(/* on success sets cart: null */),
    clearCart(): void { patchState(store, { cart: null, error: null }); }
  }))
);
```

Error handling uses plain RxJS `tap` + `catchError(() => { patchState(...); return EMPTY; })` inside the inner observable (no `tapResponse`, since `@ngrx/operators` isn't installed).

**Key Differences from store-ngrx:**
- No app-level `store/` directory: no centralized AppState, no cross-feature selectors file
- Each feature has **1 store file** instead of 5 (state + actions + reducer + effects + selectors)
- Components inject stores directly and read signals as function calls (`booksStore.booksWithAvailableStock()`), with no `Observable` and no `AsyncPipe`
- `main.ts` needs only `provideRouter` + `provideHttpClient` (no `provideStore`, `provideEffects` or `provideStoreDevtools`, so no Redux DevTools)
- Cross-store logic lives inside BooksStore's `withComputed` (injects CartStore)
- No equivalent of `reloadBooksOnCheckout$`: after checkout, book stock refreshes when the user navigates back to `/books` (which calls `loadBooks()` in `ngOnInit`)

**Color schemes:** store-ngrx uses blue (#1976d2/#1565c0), store-signals uses teal (#009688/#00897b/#00796b, light #e0f2f1).

## Development Workflow

### Full Stack Development

1. Start backend: `cd backend && mvn spring-boot:run` (with JDK 21)
2. Start frontend (in separate terminal): `cd frontend && npm run start:ngrx` or `npm run start:signals`
3. Access apps:
   - Classic NgRx: `http://localhost:4200`
   - Signal Store: `http://localhost:4300`
   - Backend API: `http://localhost:8080`
   - H2 Console: `http://localhost:8080/h2-console`

### Proxy Configuration

Both Angular apps use `frontend/proxy.conf.json` to proxy `/api/*` requests to `http://localhost:8080` (`changeOrigin: true`, `logLevel: debug`). This avoids CORS issues during development. If you change the backend port, update both the proxy configuration and `server.port` in `application.properties`.

## Important Notes

- The backend uses an **H2 in-memory database**: all data (including carts and orders) is lost on restart and the 8 seed books are re-inserted
- The frontend keeps the cart only in memory; reloading the page loses the cart reference (the cart still exists server-side)
- CORS is configured in `WebConfig` for `/api/**`; allowed origins come from `app.cors.allowed-origins` / `APP_CORS_ALLOWED_ORIGINS` and must be set to the real frontend URLs in every deployed environment
- Both Angular apps use **standalone components** (no NgModules)
- The project demonstrates state management patterns side-by-side, not production deployment
- Cart checkout validates stock availability and updates inventory atomically in a transaction
