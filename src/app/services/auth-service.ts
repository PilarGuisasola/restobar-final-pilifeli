import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LoginData } from '../interfaces/auth';
import { RestaurantService } from './restaurant-service';
import { User } from '../interfaces/user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  router = inject(Router);
  private _restaurantService = inject(RestaurantService);

  token: string | null = localStorage.getItem('token');

  private _currentUser = signal<User | null>(null);
  public currentUser = this._currentUser.asReadonly();
  public isLoggedIn = computed(() => !!this._currentUser());

  revisionTokenInterval?: ReturnType<typeof setInterval>;

  constructor() {
    if (this.token) {
      this.revisionTokenInterval = this.revisionToken();
    }
  }

  async login(loginData: LoginData) {
    try {
      const res = await fetch(
        'https://w370351.ferozo.com/api/Authentication/login',
        {
          method: 'POST', //sirve para enviar datos al servidor, ejemplo : login, register, etc.
          headers: { 
            'Content-Type': 'application/json' //le avisa a la api que le va a mandar un objeto en formato JSON
          },
          body: JSON.stringify(loginData)
        }
      );

      if (!res.ok) {
        throw new Error(`Error HTTP: ${res.status}`);
      }


      const responseText = await res.text(); //la API devuelve un token que es texto lago que el login me da cuadno sale bien, por eso se usa res.text() y no res.json()
      const responseObj = JSON.parse(responseText);

      this.token = responseObj.token;
      localStorage.setItem('token', this.token ?? ''); //que es local storage? es un objeto que permite almacenar datos en el navegador del usuario, en este caso se guarda el token para que el usuario no tenga que loguearse cada vez que entra a la app. El token es un string que sirve para identificar al usuario y darle acceso a ciertas rutas de la app. 

      if (!this.revisionTokenInterval) {
        this.revisionTokenInterval = this.revisionToken();
      }

      const userId = this.getUserIdFromToken();
      const user = await this._restaurantService.getRestaurantById(userId ?? 0);
      this._currentUser.set(user);

      return this.token;

    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    }
  }
//traduce los datos del formulario a los que pide la API y llama al método login() para autenticar al dueño del restaurante, lo obliga a que tenga restaurantName y password, que son los datos que pide la API para loguearse. El resto de los datos del formulario no se usan para loguearse, solo para registrarse.
  async loginOwner(formValue: any) {
    const loginData: LoginData = {
      restaurantName: formValue.email.trim(),
      password: formValue.password
    };
    return await this.login(loginData);
  }

  logout() {
    this.token = null;

    if (this.revisionTokenInterval) {
      clearInterval(this.revisionTokenInterval);
      this.revisionTokenInterval = undefined;
    }

    localStorage.removeItem('token');
    this.router.navigate(['/login-owner']);
  }

  private revisionToken(): ReturnType<typeof setInterval> {
    return setInterval(() => {
      if (this.token) {
        const base64Url = this.token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

        const jsonPayload = decodeURIComponent(
          window
            .atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );

        const claims: { exp: number } = JSON.parse(jsonPayload);

        if (new Date(claims.exp * 1000) < new Date()) {
          this.logout();
        }
      }
    }, 600);
  }
// Este método extrae el id del usuario del token JWT almacenado en localStorage. El token JWT tiene tres partes separadas por puntos: header, payload y signature. La parte que nos interesa es el payload, que contiene la información del usuario, incluyendo su id (sub). Este método decodifica el payload y devuelve el id del usuario.
  getUserIdFromToken(): number | null {
    const token = localStorage.getItem('token'); //lee el token guardado en localStorage. Si no hay token, devuelve null.
    if (!token) return null;

    try {
      const payloadPart = token.split('.')[1]; //agarra la parte del token que contiene la información del usuario (payload)
      const payload = JSON.parse(atob(payloadPart)); //decodifica el payload que está en base64 y lo convierte a un objeto JSON
      return payload.sub;
    } catch {
      return null;
    }
  }
}