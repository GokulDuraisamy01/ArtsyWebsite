import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [RouterModule, ReactiveFormsModule],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css'
})

export class LoginPageComponent {

  private authService = inject(AuthService);

  loginError = this.authService.loginError;
  isLoading = this.authService.showLoadingSpinner;

  formSubmitted = false;

  form = new FormGroup({
    email: new FormControl('', {
      validators: [Validators.required, Validators.email]
    }),
    password: new FormControl('', {
      validators: [Validators.required]
    })
  })

  get emailInvalid() {
    const email = this.form.get('email');
    return email?.invalid && (email?.touched || this.formSubmitted);
  }

  get emailErrorMessage() {
    if (this.form.get('email')?.errors?.['required']) return 'Email is required.';
    if (this.form.get('email')?.errors?.['email']) return 'Email must be valid.';
    return null;
  }

  get passwordInvalid() {
    const password = this.form.get('password');
    return password?.invalid && (password.touched || this.formSubmitted);
  }

  get passwordErrorMessage() {
    if (this.form.get('password')?.errors?.['required']) return 'Password is required.';
    return null;
  }

  onSubmit() {
    this.formSubmitted = true;
    
    if(this.form.invalid) {
      return;
    }

    this.authService.userData.set({
      id: '',
      fullName: '',
      email: this.form.value.email!,
      password: this.form.value.password!,
      userImg: ''
    });
    
    this.authService.doLoginCall();
  }
}
