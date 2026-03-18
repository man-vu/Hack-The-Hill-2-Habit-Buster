import axios from 'axios';
import Cookies from 'js-cookie';

// Create an Axios instance with the base URL
const api = axios.create({
  baseURL: `${process.env.REACT_APP_BACKEND_URL || "http://localhost:9897"}`,
});

// Automatically attach JWT token to all requests
api.interceptors.request.use((config) => {
  const token = Cookies.get("TOKENS");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      Cookies.remove("TOKENS");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default api;
