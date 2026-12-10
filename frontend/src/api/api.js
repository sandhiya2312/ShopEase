
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000"
});

// Automatically attach the correct authentication token
api.interceptors.request.use(
  (config) => {
    const role = localStorage.getItem("userRole");

    const token =
      role === "customer"
        ? localStorage.getItem("customerToken")
        : localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
