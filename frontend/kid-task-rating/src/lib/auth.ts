import { apiClient } from "./api";
import type { LoginRequest, RegisterRequest } from "@/types/api";

export const authService = {
  login: async (credentials: LoginRequest) => {
    const response = await apiClient.login(credentials);
    localStorage.setItem("auth_token", response.token);
    return response;
  },

  register: async (data: RegisterRequest) => {
    const response = await apiClient.register(data);
    localStorage.setItem("auth_token", response.token);
    return response;
  },

  logout: () => {
    localStorage.removeItem("auth_token");
    window.location.href = "/auth";
  },

  isAuthenticated: () => {
    return !!localStorage.getItem("auth_token");
  },

  getToken: () => {
    return localStorage.getItem("auth_token");
  },
};
