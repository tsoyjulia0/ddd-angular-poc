import { User } from './user.model';

export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  name: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
