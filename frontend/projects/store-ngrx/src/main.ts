import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { booksReducer, BooksEffects } from './app/features/books';
import { cartReducer, CartEffects } from './app/features/cart';
import { errorInterceptor } from './app/core';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([errorInterceptor])),
    provideStore({
      books: booksReducer,
      cart: cartReducer
    }),
    provideEffects([BooksEffects, CartEffects]),
    provideStoreDevtools({
      maxAge: 25,
      logOnly: false,
      autoPause: false,
      trace: false,
      traceLimit: 75,
    })
  ],
}).catch(err => console.error(err));
