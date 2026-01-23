export interface LoginResponse {
  access_token: string;
  token_type: "bearer";
}

export interface User {
  id: number;
  name: string;
  email: string;
}

export type AuthContextType = {
  user: User;
};