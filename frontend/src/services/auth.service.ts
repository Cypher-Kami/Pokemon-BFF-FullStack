import api from "./api";
import { LoginResponse } from "@/types/auth";

export const login = async (
  email: string,
  password: string
): Promise<LoginResponse> => {
  const { data } = await api.post<LoginResponse>("/login", {
    email,
    password,
  });

  localStorage.setItem("token", data.access_token);
  return data;
};

export const register = async (
  name: string,
  email: string,
  password: string
): Promise<void> => {
  await api.post("/register", {
    name,
    email,
    password,
  });
};

export const getMe = async () => {
  const { data } = await api.get("/me");
  return data;
};

export const logout = () => {
  localStorage.removeItem("token");
};
