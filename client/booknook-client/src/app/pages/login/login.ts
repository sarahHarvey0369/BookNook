import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../core/services/auth';
import { LoginRequest } from '../../core/models/auth.models';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  readonly loginForm = this.formBuilder.nonNullable.group({
    email:['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  errorMessage = '';
  successMessage = '';
  isSubmitting =  false;

  constructor() {
    const navigation = this.router.currentNavigation();
    this.successMessage = navigation?.extras.state?.['message'] ?? '';
  }

  onSubmit(): void {
    if (this.loginForm.invalid || this.isSubmitting) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.isSubmitting = true;

    const request: LoginRequest = this.loginForm.getRawValue();

    this.auth.login(request).subscribe({
      next: () => {
        this.isSubmitting = false;

        const returnUrl = this.router.parseUrl(this.router.url).queryParams['returnUrl'];

        this.router.navigateByUrl(
          typeof returnUrl === 'string' && returnUrl.startsWith('/')
            ? returnUrl
            : '/library'
        );
      },
      error: (error) => {
        this.isSubmitting = false;
        this.errorMessage = error.error?.message ?? 'Unable to log in. Please try again.'; 
      }
    });
  }
}
