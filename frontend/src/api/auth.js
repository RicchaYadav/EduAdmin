import api from "./axios";

export const authApi = {
  login: (username, password) => api.post("/auth/login", { username, password }),
  register: (username, password) => api.post("/auth/register", { username, password }),
};
