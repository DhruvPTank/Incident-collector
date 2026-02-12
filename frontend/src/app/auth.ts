import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';
import { concatMap, tap } from 'rxjs';
import { environment } from '../environments/environment';

export interface RegisterUser {
  ytkid: string,
  email: string,
  password: string
}

export interface LoginPayload {
  ytkid: string,
  password: string
}
export interface ForgotPasswordPayload {
  ytkid: string,
  email: string
}

export interface User {
  ytkid: string | null,
  is_admin: boolean
}

interface LoginResponse {
  ytkid: string,
  token: string,
  role: 'admin' | undefined
}

interface ForgotPasswordResponse {
  ytkid: string,
  email: string,
  role: 'admin' | undefined
}

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private http = inject(HttpClient);
  private API_ENDPOINT = environment.API_ENDPOINT + '/auth';
  user: WritableSignal<User | undefined> = signal(undefined);
  router = inject(Router)

  constructor() { }

  register(user: RegisterUser) {
    return this.http.post(this.API_ENDPOINT + '/register', user)
      .pipe(tap(() => this.router.navigateByUrl('/login')));
  }

  login(payload: LoginPayload) {
    return this.http.post<LoginResponse>(this.API_ENDPOINT + '/login', payload)
      .pipe(
        tap(({ token }) => { localStorage.setItem('token', token); }),
        concatMap(() => this.getMe()),
        tap(() => this.router.navigate(this.user()?.is_admin ? ['prasang-list'] : ['my-prasangs']))
      );
  }

   forgotPassword(payload: ForgotPasswordPayload) {
    return this.http.post<ForgotPasswordResponse>(this.API_ENDPOINT + '/forgot-password', payload)
      .pipe(tap(() => this.router.navigateByUrl('/login')));
  }

  logout() {
    this.user.set(undefined);
    return this.http.post(this.API_ENDPOINT + '/logout', {}).pipe(
      tap(r => localStorage.removeItem('token'))
    );
  }

  getMe() {
    return this.http.get<User>(this.API_ENDPOINT + '/me')
      .pipe(
        tap(u => this.user.set(u))
      );
  }
}
