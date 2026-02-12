import { CanActivateFn } from '@angular/router';
import { Auth } from '../auth';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(Auth);
  if (!authService.user()) {
    return false;
  }
  return true;
};
