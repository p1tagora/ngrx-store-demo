# NgRx Store Demo

This repository hosts a Spring Boot backend and two Angular frontends to compare classic NgRx Store vs. NgRx Signal Store, side by side.

## Structure
```
ngrx-store-demo/
├─ backend/                            # Spring Boot API
├─ frontend/                           # Angular workspace
│  ├─ projects/
│  │  ├─ store-ngrx/                   # App A: classic NgRx Store (hello world)
│  │  └─ store-signals/                # App B: NgRx Signal Store (hello world)
│  └─ proxy.conf.json                  # Dev proxy to Spring Boot backend
└─ README.md
```

## Prerequisites
- Java 17+
- Node.js 18.13+ and npm 9+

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

### Notes
- If you change the backend port, update `frontend/proxy.conf.json` accordingly.
- If you see CORS errors, ensure the backend is running and that you’re calling `/api/...` paths from the frontends.
