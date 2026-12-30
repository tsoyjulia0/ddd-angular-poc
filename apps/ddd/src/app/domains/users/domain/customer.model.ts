export interface Customer {
  id: number;
  name: string;
  email: string;
  address: string;
}

export type ProfileChanges = Pick<Customer, 'name' | 'address'>;
