import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      console.group(`HTTP Error: ${req.method} ${req.url}`);
      console.log('Status:', error.status, error.statusText);
      console.log('Backend Error:', error.error);
      if (error.error?.message) {
        console.log('Error Message:', error.error.message);
      }
      if (error.error?.errors) {
        console.log('Validation Errors:', error.error.errors);
      }
      console.log('Full Error Object:', error);
      console.groupEnd();

      return throwError(() => error);
    })
  );
};
