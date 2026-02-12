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
  selector: 'app-forgot-password',
  imports: [
    NzCardModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzFormModule,
    NzInputModule,
    NzIconModule,
    RouterModule,
  ],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss'
})
export class ForgotPassword {

  router = inject(Router);
  authService = inject(Auth);
  fb = inject(NonNullableFormBuilder);
  forgotPasswordForm = this.fb.group({
    ytkid: ['', [Validators.required]],
    email: ['', [Validators.required]],
  });

  submitForm() {
    const { ytkid, email } = this.forgotPasswordForm.value;
    if (ytkid && email) {
      this.authService.forgotPassword({ ytkid, email }).subscribe();
    }
  }

  showPassword = false;

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

}
