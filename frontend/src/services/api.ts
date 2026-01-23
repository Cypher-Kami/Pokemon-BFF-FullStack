import axios, { InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

api.interceptors.request.use(
  (request: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        request.headers.Authorization = `Bearer ${token}`;
      }
    }
    return request;
  }
);

// Interceptor para manejar errores 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // No redirigir si el error viene de login o register
      const url = error.config?.url || "";
      if (!url.includes("/login") && !url.includes("/register")) {
        if (typeof window !== "undefined") {
          localStorage.removeItem("token");
          window.location.href = "/";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
