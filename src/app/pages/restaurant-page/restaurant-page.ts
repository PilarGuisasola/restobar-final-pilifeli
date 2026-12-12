import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { RestaurantService } from '../../services/restaurant-service';
import { Products } from '../../services/products-service';
import { AuthService } from '../../services/auth-service';
import { Restaurant } from '../../interfaces/restaurants';
import { Spinner } from '../../components/spinner/spinner';

@Component({
  selector: 'app-restaurant-page',
  imports: [RouterLink, Spinner, FormsModule],
  templateUrl: './restaurant-page.html',
  styleUrl: './restaurant-page.css'
})
export class RestaurantMenuPage implements OnInit {
  private restaurantService = inject(RestaurantService);
  private productService = inject(Products);
  private authService = inject(AuthService);
  private _cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  loading = false;
  myId: number | null = null;     // id del dueño logueado (null si es invitado)

  allRestaurants: Restaurant[] = [];    // todos los que devuelve la API
  cleanRestaurants: Restaurant[] = [];  // solo los que tienen menú y sin nombres repetidos

  showAll = false;   // false = lista limpia, true = todos
  search = '';       // texto del buscador

  async ngOnInit() {
    this.loading = true;
    this.myId = this.authService.getUserIdFromToken();

    try {
      this.allRestaurants = await this.restaurantService.getRestaurants();
      this.cleanRestaurants = await this.filterRestaurants(this.allRestaurants);
    } catch (error) {
      console.error(error);
    } finally {
      this.loading = false;
      this._cdr.detectChanges();
    }
  }

  // Deja solo los restaurantes que tienen al menos 1 producto y quita los nombres repetidos
  private async filterRestaurants(list: Restaurant[]): Promise<Restaurant[]> {
    // Pedimos los productos de todos los restaurantes al mismo tiempo
    const productCounts = await Promise.all(
      list.map(rest =>
        this.productService.getProductsById(Number(rest.id))
          .then((products: any[]) => products.length)
          .catch(() => 0)
      )
    );

    const seenNames = new Set<string>();

    return list.filter((rest, index) => {
      const name = (rest.restaurantName ?? '').trim().toLowerCase();

      if (!name) return false;                      // sin nombre
      if (productCounts[index] === 0) return false; // sin productos
      if (seenNames.has(name)) return false;        // nombre repetido

      seenNames.add(name);
      return true;
    });
  }

  // Lista que se muestra: limpia o completa, filtrada por el buscador
  get visibleRestaurants(): Restaurant[] {
    const base = this.showAll ? this.allRestaurants : this.cleanRestaurants;
    const text = this.search.trim().toLowerCase();

    if (!text) return base;

    return base.filter(rest =>
      (rest.restaurantName ?? '').toLowerCase().includes(text) ||
      (rest.address ?? '').toLowerCase().includes(text)
    );
  }

  toggleShowAll() {
    this.showAll = !this.showAll;
  }

  // Primera letra del nombre, para el círculo de la tarjeta
  initial(name: string): string {
    return (name ?? '').trim().charAt(0).toUpperCase() || '?';
  }

  goToRestaurant(id: string) {
    this.router.navigate(['/menu', id]);
  }

  goToMyPanel() {
    this.router.navigate(['/menu', this.myId]);
  }
}
