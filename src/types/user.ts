export type Role = "user" | "operator" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified: boolean;
}

export interface Session {
  user: User;
}
