import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart-service';
import { CartItem } from '../../interfaces/cart-item';
import { DecimalPipe } from '@angular/common';
import { RestaurantService } from '../../services/restaurant-service';
import { BackButton } from '../../components/back-button/back-button';

@Component({
  selector: 'app-cart',
  imports: [DecimalPipe, BackButton],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {

  cartService = inject(CartService);
  private router = inject(Router);
  private restaurantService = inject(RestaurantService);

  restaurantPhone = '';
  cartItems: CartItem[] = [];
  total: number = 0;

  ngOnInit() {
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
      this.total = this.cartService.getTotalPrice();
    });
    this.loadRestaurantPhone();
  }

  // Busca el teléfono del restaurante dueño de los productos del carrito
  async loadRestaurantPhone() {
    if (this.cartItems.length === 0) return;
    try {
      const restaurant = await this.restaurantService.getRestaurantById(this.cartItems[0].product.userId);
      // Dejamos solo los números (wa.me no acepta espacios ni guiones)
      this.restaurantPhone = String(restaurant.phoneNumber ?? '').replace(/\D/g, '');
    } catch (error) {
      console.error(error);
    }
  }

  increaseQty(item: CartItem) {
    this.cartService.addToCart(item.product, 1);
  }

  decreaseQty(item: CartItem) {
    if (item.quantity > 1) {
      this.cartService.addToCart(item.product, -1);
    } else {
      this.removeItem(item);
    }
  }

  removeItem(item: CartItem) {
    if (confirm(`¿Quitar ${item.product.name} del pedido?`)) {
      this.cartService.removeFromCart(item.product.id);
    }
  }

  checkout() {
    if (this.cartItems.length === 0) return;

    const confirmOrder = confirm(`¿Confirmar pedido por $ ${this.total}?`);

    if (confirmOrder) {
      const sent = this.sendToWhatsApp();
      if (!sent) return;

      this.cartService.clearCart();
      this.router.navigate(['/restaurant-page']);
    }
  }

  sendToWhatsApp(): boolean {
    let phone = this.restaurantPhone;
    if (!phone) {
      alert('Este restaurante no tiene un teléfono cargado.');
      return false;
    }
    // wa.me necesita el código de país (Argentina: 549)
    if (!phone.startsWith('54')) {
      phone = '549' + phone;
    }
    let message = 'Hola! Quiero realizar el siguiente pedido:%0A%0A';

    this.cartItems.forEach(item => {
      message += `- ${item.quantity}x ${item.product.name} ($${item.subtotal})%0A`;
    });

    message += `%0A*Total: $${this.total}*`;

    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
    return true;
  }
}