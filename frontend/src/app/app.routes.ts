import { Router, Routes } from '@angular/router';
import { authGuard } from './auth/auth-guard';
import { inject } from '@angular/core';
import { Auth } from './auth';

const protectedRoutes: Routes = [
  {
    path: 'prasang-form',
    title: 'Prasang Form',
    loadComponent: () => import('./prasang-form/prasang-form').then(c => c.PrasangForm)
  },
  {
    path: 'my-prasangs',
    title: 'Prasang List',
    canActivate: [
      () => {
        if (!inject(Auth).user()?.is_admin) { return true; }
        return inject(Router).navigate(['prasang-list']);
      }
    ],
    loadComponent: () => import('./my-prasangs/my-prasangs').then(c => c.MyPrasangs)
  },
  {
    path: '',
    canActivate: [
      () => {
        if (inject(Auth).user()?.is_admin) { return true; }
        return inject(Router).navigate(['forbidden'], { skipLocationChange: true });
      }
    ],
    loadChildren: () => [
      {
        path: 'prasang-list',
        title: 'All Prasangs',
        loadComponent: () => import('./prasang-list/prasang-list').then(c => c.PrasangList)
      },
      {
        path: 'users',
        loadComponent: () => import('./users/users').then(c => c.Users)
      },
      {
        path: 'subject',
        loadComponent: () => import('./subject/subject').then(s => s.Subject)
      }
    ]
  }
];

const publicRoutes = [
  {
    path: 'login',
    title: 'Login',
    loadComponent: () => import('./login/login').then(c => c.Login)
  },
  {
    path: 'register',
    title: 'Register',
    loadComponent: () => import('./register/register').then(c => c.Register)
  },
  {
    path: 'forgot-password',
    title: 'forgot-password',
    loadComponent: () => import('./forgot-password/forgot-password').then(c => c.ForgotPassword)
  },
];

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: () => {
      const user = inject(Auth).user();
      const router = inject(Router);
      if (!user) {
        return router.createUrlTree(['/login']);
      }
      return router.createUrlTree([user.is_admin ? '/prasang-list' : 'my-prasangs']);
    },
  },
  {
    path: '',
    canActivate: [
      () => {
        const user = inject(Auth).user();
        if (!user) { return true; }
        return inject(Router).navigateByUrl(user.is_admin ? '/prasang-list' : '/my-prasangs');
      }
    ],
    loadChildren: () => publicRoutes
  },
  {
    path: '',
    canActivate: [authGuard],
    loadChildren: () => protectedRoutes
  },
  {
    path: 'forbidden',
    loadComponent: () => import('./forbidden/forbidden').then(c => c.Forbidden)
  }
];
