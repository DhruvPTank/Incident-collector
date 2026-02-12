import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const path = new URL(req.url);

  return next(req).pipe(tap({
    error: (err: HttpErrorResponse) => {
      if (err.status == 401 && path.pathname != '/api/auth/me') {
        router.navigate(['/login']);
        return;
      }
    }
  }));
};
