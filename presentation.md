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

## Key Takeaways

- **Predictable** — state changes are explicit and traceable
- **Debuggable** — DevTools, action log, time-travel
- **Scalable** — feature-based slices, composed selectors
- **Trade-off** — more boilerplate in exchange for structure
