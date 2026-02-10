# State Management with NgRx Store

Redux Pattern, Core Concepts & Bookstore Demo

---

## The Problem

- State is everywhere: server data, UI flags, user input, navigation
- Without structure, each component manages its own copy → **data gets out of sync**
- Shared state between sibling or distant components leads to **prop drilling** or **tight coupling**
- Async operations (API calls, timers) make it hard to know **what changed, when, and why**
- Debugging becomes guesswork — no history, no traceability

---

## Redux Pattern

Three principles:

- **Single source of truth** — the entire app state lives in one centralized store
- **State is read-only** — components never mutate state directly; they express intent by dispatching actions
- **Changes are predictable** — new state is always computed from the previous state + an action, with no side effects

---

## Redux Data Flow

`View → Action → Reducer → State → View`

1. User interacts with the UI
2. Component dispatches an **Action** (what happened)
3. **Reducer** computes new state from current state + action
4. **State** updates immutably
5. UI re-renders from new state

---

## NgRx Store

- Redux pattern for Angular
- **RxJS-powered** — state exposed as Observables
- Adds **Effects** for side effects (API calls, navigation)
- Adds **Selectors** for efficient derived state
- DevTools integration for time-travel debugging

---

## NgRx Building Blocks

| Concept       | Role                                               |
|---------------|----------------------------------------------------|
| **Actions**   | Describe unique events (e.g. `[Books] Load Books`) |
| **Reducers**  | Pure functions: `(state, action) → newState`       |
| **Effects**   | Handle side effects (HTTP, logging) outside reducers |
| **Selectors** | Derive and memoize slices of state                 |
| **Store**     | The single state container, injected via DI        |

---

## NgRx Data Flow (with Effects)

```
Component  ──dispatch──►  Action
                            │
                    ┌───────┴───────┐
                    ▼               ▼
                 Reducer         Effect
                    │               │
                    ▼           API Call
                  State             │
                    │               ▼
                 Selector     Success/Failure Action
                    │               │
                    ▼               ▼
                Component        Reducer ──► State ──► ...
```

---

## Demo: Bookstore App

- **Backend**: Spring Boot REST API + H2 in-memory DB
- **Frontend**: Angular 20 + NgRx Store (port 4200)
- Features: browse books, manage shopping cart, checkout
- Router-based navigation — state persists across views

---

## Demo: State Architecture

```
AppState
├── books: BookState
│     books[]          ← all books from API
│     selectedBook     loading     error
│
└── cart: CartState
      cart (items[])   loading     error
```

Two feature slices, composed at root level.

---

## Demo: Actions & Effects

**Books**: `loadBooks → API → loadBooksSuccess / loadBooksFailure`

**Cart**: `addToCart → Effect checks if cart exists → creates cart if needed → API addItem → addItemSuccess`

- Components dispatch simple actions (no cart ID needed)
- Effects encapsulate orchestration logic

---

## Demo: Cross-Feature Selector

```typescript
selectBooksWithAvailableStock = createSelector(
  selectAllBooks,
  selectCartItems,
  (books, cartItems) => books.map(book => ({
    ...book,
    stock: book.stock - (cartQuantity || 0)
  }))
);
```

- Combines two feature slices — computed, memoized, reactive
- Stock updates instantly when cart changes, no extra actions needed

---

## What Are Signals?

A **signal** is a reactive primitive introduced in Angular 16+:

```typescript
const count = signal(0);        // writable signal — holds a value
const double = computed(() =>   // computed signal — derived, auto-tracked
  count() * 2
);

count();        // read: returns 0
count.set(5);   // write: count is now 5, double auto-updates to 10
count.update(v => v + 1);  // write: count is now 6
```

- **Read** by calling the signal as a function — `count()`
- **Write** via `set()` or `update()` — only on writable signals
- **Derive** via `computed()` — recalculates only when dependencies change
- Angular's change detection tracks which signals a template reads and updates **only those DOM nodes**

---

## Signals vs Observables

| Aspect              | Observables (RxJS)                  | Signals                          |
|---------------------|-------------------------------------|----------------------------------|
| **Read value**      | Subscribe / `async` pipe            | Call as function: `count()`      |
| **Current value**   | Not always available (push-based)   | Always synchronous (pull-based)  |
| **Derived state**   | `combineLatest`, `map`, pipes       | `computed(() => ...)`            |
| **Subscriptions**   | Must unsubscribe to avoid leaks     | No subscriptions, no leaks       |
| **Change detection**| Zone.js checks entire component tree| Fine-grained — only affected nodes|
| **Learning curve**  | Steep (operators, async patterns)   | Low (just functions and values)  |

Signals don't replace Observables — they complement them. Use Observables for **streams** (HTTP, WebSockets, events), Signals for **state**.

---

## NgRx Signal Store

- **Alternative approach** to state management in Angular
- Built on **Angular Signals** — fine-grained reactivity without RxJS in templates
- Uses **functional composition** instead of Redux pattern
- Each feature store is a single file: `signalStore()` with composable features
- No actions, no reducers, no effects files — methods ARE the API

---

## Signal Store Building Blocks

| Concept          | Role                                                    |
|------------------|---------------------------------------------------------|
| **withState**    | Declares initial state as signals                       |
| **withComputed** | Derived signals (like selectors, but auto-tracked)      |
| **withMethods**  | Operations that update state (sync or async via rxMethod)|
| **patchState**   | Immutable state updates inside methods                  |
| **rxMethod**     | Bridges RxJS for async operations (API calls)           |

---

## Signal Store Data Flow

```
Component  ──calls──►  Store Method
                            │
                        rxMethod pipe
                            │
                        API Call
                            │
                            ▼
                     patchState(store, { ... })
                            │
                            ▼
                     Signals update
                            │
                    ┌───────┴───────┐
                    ▼               ▼
               Computed         Template
              (recompute)     (auto-refresh)
```

---

## Demo: Signal Store Architecture

```
BooksStore (signalStore, providedIn: 'root')
├── state:    books[]   selectedBook   loading   error
├── computed: booksWithAvailableStock ← injects CartStore
└── methods:  loadBooks()   loadBook()   clearSelectedBook()

CartStore (signalStore, providedIn: 'root')
├── state:    cart   loading   error
├── computed: cartItems   cartItemCount   cartTotal
└── methods:  addToCart()   updateCartItem()   removeCartItem()
              checkout()    clearCart()
```

No centralized AppState — stores are self-contained services.

---

## Demo: Signal Store Methods

**Cart — addToCart (replaces action + effect + reducer):**

```typescript
addToCart: rxMethod<{ bookId: number; quantity: number }>(
  pipe(
    tap(() => patchState(store, { loading: true, error: null })),
    switchMap(({ bookId, quantity }) => {
      const cart = store.cart();          // read signal directly
      if (!cart) {
        return cartService.createCart().pipe(
          switchMap(newCart => cartService.addItem(newCart.id, { bookId, quantity }))
        );
      }
      return cartService.addItem(cart.id, { bookId, quantity });
    }),
    tap(updatedCart => patchState(store, { cart: updatedCart, loading: false }))
  )
)
```

---

## Demo: Cross-Store Computed Signal

```typescript
// Inside BooksStore — withComputed
const cartStore = inject(CartStore);

booksWithAvailableStock: computed(() => {
  const books = store.books();
  const cartItems = cartStore.cartItems();
  return books.map(book => {
    const cartItem = cartItems.find(item => item.book.id === book.id);
    return { ...book, stock: book.stock - (cartItem?.quantity ?? 0) };
  });
})
```

- Inject another store directly — no cross-feature selector files
- Signal graph auto-tracks dependencies, recomputes on change

---

## Demo: Components with Signals

**Classic NgRx (Observables + AsyncPipe):**
```typescript
readonly books$ = this.store.select(selectBooksWithAvailableStock);
readonly loading$ = this.store.select(selectBooksLoading);
// template: @if (loading$ | async) { ... }
//           @for (book of books$ | async; ...) { ... }
```

**Signal Store (direct signal reads):**
```typescript
readonly booksStore = inject(BooksStore);
// template: @if (booksStore.loading()) { ... }
//           @for (book of booksStore.booksWithAvailableStock(); ...) { ... }
```

No `AsyncPipe`, no `Observable` subscriptions in components.

---

## Comparison: Classic NgRx vs Signal Store

| Aspect               | Classic NgRx Store              | NgRx Signal Store             |
|----------------------|---------------------------------|-------------------------------|
| **Files per feature** | 5 (state, actions, reducer, effects, selectors) | 1 (store.ts) |
| **Total store files** | ~15 (+ app selectors)          | 2                             |
| **State updates**    | Dispatch action → Reducer       | Call method → patchState      |
| **Side effects**     | Effects (separate class)        | rxMethod (inline in store)    |
| **Derived state**    | Selectors (memoized)            | computed() signals            |
| **Cross-feature**    | Cross-feature selector file     | inject() another store        |
| **Template binding** | Observable + AsyncPipe          | Signal function calls         |
| **Bootstrap config** | provideStore + provideEffects + provideStoreDevtools | Nothing (providedIn: 'root') |

---

## Comparison: When to Use Which

**Classic NgRx Store** — choose when:
- Large team needs strict conventions and traceability
- Action log / time-travel debugging is essential
- Complex action orchestration across many features
- You want DevTools integration out of the box

**NgRx Signal Store** — choose when:
- You want less boilerplate and faster development
- Fine-grained reactivity matters (no zone.js overhead)
- Team is comfortable with Angular Signals
- Feature stores are relatively independent

---

## Key Takeaways

- **Classic NgRx** — predictable, debuggable, scalable; more boilerplate in exchange for structure
- **Signal Store** — same state management rigor with dramatically less code
- Both enforce **unidirectional data flow** and **immutable state**
- Signal Store is not a replacement — it's an **alternative** for different trade-offs
- Choose based on team size, debugging needs, and complexity
