import axios from "axios";

const rawUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
const API_BASE_URL = rawUrl
  ? rawUrl.endsWith("/api")
    ? rawUrl
    : `${rawUrl}/api`
  : "/api";

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("mygarage_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      const hadToken = Boolean(localStorage.getItem("mygarage_token"));
      localStorage.removeItem("mygarage_token");
      localStorage.removeItem("mygarage_user");
      if (hadToken && !window.location.pathname.startsWith("/login")) {
        window.dispatchEvent(new Event("mygarage:unauthorized"));
      }
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = "Something went wrong") => {
  return error?.response?.data?.message || error?.message || fallback;
};

export default axiosClient;
