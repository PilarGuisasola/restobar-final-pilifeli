//declaration merging : dos interfaces con el mismo nombre se combinan en una sola
export interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
}

export interface User {
  address: string;
  firstName: string;
  id: number;
  lastName: string;
  password: string;
  phoneNumber: string;
  restaurantName: string;
}
