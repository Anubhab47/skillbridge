import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Skip authentication for all message routes
    if (request.url.includes('/api/messages')) {
      console.log('AuthInterceptor: Bypassing auth for message routes');
      const unAuthReq = request.clone({
        headers: request.headers.delete('Authorization')
      });
      return next.handle(unAuthReq);
    }

    // Get the auth token from localStorage directly
    const authToken = localStorage.getItem('token');

    // Clone the request and add authorization header if token exists
    if (authToken) {
      console.log('AuthInterceptor: Adding token to request', request.url);
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${authToken}`
        }
      });
    } else {
      console.log('AuthInterceptor: No token found for request', request.url);
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        console.log('AuthInterceptor: Error response', error.status, error.message);
        if (error.status === 401) {
          // Handle unauthorized access
          console.log('AuthInterceptor: 401 Unauthorized, logging out');
          this.authService.logout();
        }
        return throwError(() => error);
      })
    );
  }
}
