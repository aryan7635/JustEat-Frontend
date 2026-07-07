import axios from "axios";

/**
 * Pre-configured Axios instance.
 * All API calls use this instance so the base URL and auth header
 * are set in one place.
 */
const api = axios.create({
  baseURL:
    (process.env.REACT_APP_API_URL ||
      "https://justeat-backend-12345-hmbyfxggencpeta9.centralindia-01.azurewebsites.net/swagger-ui/index.html#") +
    "/api",
});
/**
 * Request interceptor — automatically attach the JWT token to every request.
 * If the token is not in localStorage (user is logged out), the header is not set.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Response interceptor — if the server returns 401 (token expired / invalid),
 * automatically clear localStorage and redirect to login.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;
