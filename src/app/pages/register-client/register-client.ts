import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { RegisterData, UsersService } from '../../services/users-services';
import { Spinner } from '../../components/spinner/spinner';
import { BackButton } from '../../components/back-button/back-button';

@Component({
  selector: 'app-register-page',
  imports: [RouterModule, ReactiveFormsModule, Spinner, BackButton],
  templateUrl: './register-client.html',
  styleUrl: './register-client.css'
})
export class RegisterPage {
  errorRegister = false;
  usersService = inject(UsersService);
  isLoading = false;
  router = inject(Router);
  cdr = inject(ChangeDetectorRef)


  registerForm = new FormGroup({
    restaurantName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(4)]
    }),
    firstName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    lastName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    address: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    phoneNumber: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
  });


    async onSubmit() {
    if (this.registerForm.invalid || this.isLoading) return;

    this.isLoading = true;
    this.errorRegister = false;
    this.cdr.detectChanges();

    try {
      const data = this.registerForm.getRawValue();
      data.restaurantName = data.restaurantName.trim();
      await this.usersService.register(data);
      this.router.navigate(['/login-owner']);
    } catch (error) {
      console.error(error);
      this.errorRegister = true;
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

}