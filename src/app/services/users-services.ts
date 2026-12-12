import { Injectable } from '@angular/core';

export interface RegisterData {
  restaurantName: string;
  firstName: string;
  lastName: string;
  password: string;
  address: string;
  phoneNumber: string;
}

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  async register(registerData: RegisterData): Promise<void> {
    const res = await fetch('https://w370351.ferozo.com/api/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(registerData)
    });

    // La API responde 200 sin cuerpo, por eso no se hace res.json()
    if (!res.ok) {
      throw new Error(`HTTP error ${res.status}`);
    }
  }
}