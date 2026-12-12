import { Component, inject, input } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-back-button',
  templateUrl: './back-button.html',
  styleUrl: './back-button.css'
})
export class BackButton {
  // Datos que recibe desde el componente padre (input = forma nueva de @Input)
  link = input('');          // ruta a la que vuelve, ej: '/restaurant-page'
  label = input('Volver');   // texto del botón

  private router = inject(Router);
  private location = inject(Location);

  goBack() {
    if (this.link()) {
      // Si nos pasaron una ruta, vamos a esa ruta
      this.router.navigateByUrl(this.link());
    } else {
      // Si no, volvemos a la página anterior del historial
      this.location.back();
    }
  }
}
