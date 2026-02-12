import { HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs';

/**
 * send cookies with request
 */
export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  if (token) {
    const reqWithCookies = req.clone({
      headers: req.headers.set('Authorization', 'Bearer ' + token)
    });
    // reqWithCookies.headers.append('Authorization', 'Bearer ' + token);
    return next(reqWithCookies);
  }
  // const reqWithCookies = req.clone({ withCredentials: true });
  return next(req);
};
