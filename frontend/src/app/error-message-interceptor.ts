import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { tap } from 'rxjs';

export const errorMessageInterceptor: HttpInterceptorFn = (req, next) => {
  const message = inject(NzMessageService);
  const path = new URL(req.url);
  return next(req).pipe(
    tap({
      next: (response) => {
        if (response instanceof HttpResponse && (response.body as any)?.message) {
          message.success((response.body as any)?.message || 'Success!');
        }
      },
      error: (error: HttpErrorResponse) => {
        if (path.pathname != '/api/auth/me') {
          message.error(error.error.message || 'Something went wrong!');
          return;
        }
      }
    })
  );
};
