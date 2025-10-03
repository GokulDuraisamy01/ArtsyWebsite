import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-registration-page',
  standalone: true,
  imports: [RouterModule, ReactiveFormsModule],
  templateUrl: './registration-page.component.html',
  styleUrl: './registration-page.component.css'
})
export class RegistrationPageComponent {

  private authService = inject(AuthService);

  registrationError = this.authService.registrationError;
  isLoading = this.authService.showLoadingSpinner;

  formSubmitted = false;

  form = new FormGroup({
    fullName: new FormControl('', {
      validators: [Validators.required]
    }),
    email: new FormControl('', {
      validators: [Validators.required, Validators.email]
    }),
    password: new FormControl('', {
      validators: [Validators.required]
    })
  })

  get fullNameInvalid() {
    const fullName = this.form.get('fullName');
    return fullName?.invalid && (fullName?.touched || this.formSubmitted);
  }

  get fullNameErrorMessage() {
    if (this.form.get('fullName')?.errors?.['required']) return 'Fullname is required.';
    return null;
  }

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

    if (this.form.invalid) {
      return;
    }

    this.authService.userData.set({
      id: '',
      fullName: this.form.value.fullName!,
      email: this.form.value.email!,
      password: this.form.value.password!,
      userImg: ''
    });

    this.authService.doRegistrationCall();
  }
}
