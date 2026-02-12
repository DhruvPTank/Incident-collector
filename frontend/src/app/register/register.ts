import { Component, inject } from '@angular/core';
import { NzCardModule } from "ng-zorro-antd/card";
import { NzFormModule } from "ng-zorro-antd/form";
import { NzButtonModule } from "ng-zorro-antd/button";
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzInputModule } from 'ng-zorro-antd/input';
import { RouterModule } from '@angular/router';
import { Auth, RegisterUser } from '../auth';
import { tap } from 'rxjs';

@Component({
  selector: 'app-register',
  imports: [
    NzCardModule,
    NzFormModule,
    NzButtonModule,
    ReactiveFormsModule,
    NzInputModule,
    RouterModule,
  ],
  providers: [
    Auth
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register {
  fb = inject(NonNullableFormBuilder);
  authService = inject(Auth);
  registerForm = this.fb.group({
    ytkid: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  submitForm() {
    const user: RegisterUser = this.registerForm.getRawValue();
    this.authService.register(user).subscribe();
  }
}