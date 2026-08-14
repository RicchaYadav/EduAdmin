import axios from "axios";

// Single shared axios instance - every API call in the app goes through this,
// so if the backend URL ever changes (e.g. deploying to a real server later),
// you only update it in ONE place instead of every component.
// VITE_API_URL is set at build time (see .env.example) - in production this
// points at your deployed backend; locally it falls back to the Spring Boot
// dev server.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Runs before every request: if we have a login token stored, attach it as
// "Authorization: Bearer <token>" automatically. This means individual page
// components never have to think about auth - they just call the API
// normally and this interceptor handles proving who's logged in.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the backend ever responds 401 (missing/expired/invalid token), the
// safest thing to do is clear the stale token and send the user back to
// login - staying "logged in" with a token the server no longer accepts
// just means every subsequent request fails silently otherwise.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("authUsername");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
