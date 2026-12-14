import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { Spinner } from '../../components/spinner/spinner';
import { BackButton } from '../../components/back-button/back-button';


@Component({
  selector: 'app-login-owner',
  imports: [FormsModule, RouterModule, Spinner, BackButton],
  templateUrl: './login-owner.html',
  styleUrl: './login-owner.css'
})
export class LoginOwnerComponent{
  authService = inject(AuthService);
  router = inject(Router);
  cdr = inject(ChangeDetectorRef);


  errorLogin = false;
  isLoading = false;


  async loginOwner(form: any) {
    this.errorLogin = false; 
    
    if (form.invalid) return; //corta la ejecución si el formulario es inválido

    this.isLoading = true; // Muestra el spinner mientras se procesa el login
    
    try {
      await this.authService.loginOwner(form.value); // Llama al método loginOwner del AuthService para autenticar al dueño del restaurante, la pagina no habla con la API directamente, sino que lo hace a través del servicio AuthService.
      
      localStorage.setItem('role', 'owner'); 
      const restaurantId = this.authService.currentUser()?.id; 
      this.router.navigate(['/menu', restaurantId]);
      this.isLoading = false;
      this.cdr.detectChanges();
    } catch (error) {
      console.error(error);
      this.errorLogin = true;
      this.isLoading = false;
      this.cdr.detectChanges();
    } finally { //finally se ejecuta siempre, apaga el spinner y actualiza la vista
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }
}