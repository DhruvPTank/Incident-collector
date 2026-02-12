import { Component, inject, OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { Router, RouterModule } from "@angular/router";
import { Auth } from '../auth';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-login',
  imports: [
    NzCardModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzFormModule,
    NzInputModule,
    NzIconModule,
    RouterModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {

  router = inject(Router);
  authService = inject(Auth);
  fb = inject(NonNullableFormBuilder);
  loginForm = this.fb.group({
    ytkid: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  submitForm() {
    const { ytkid, password } = this.loginForm.value;
    if (ytkid && password) {
      this.authService.login({ ytkid, password }).subscribe();
    }
  }

  showPassword = false;

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

}
