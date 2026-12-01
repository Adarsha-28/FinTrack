
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const api = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
});

const refreshClient = axios.create({
    baseURL: BASE_URL,
    withCredentials: true
});

let accessToken = null;
let refreshPromise = null;

export const setAccessToken = (token) => {
    accessToken = token;
};

export const getAccessToken = () => accessToken;

export const getCsrfToken = () => {
    const cookie = document.cookie
        .split("; ")
        .find((item) => item.startsWith("XSRF-TOKEN="));

    return cookie
        ? decodeURIComponent(cookie.substring("XSRF-TOKEN=".length))
        : null;
};

api.interceptors.request.use(
    (config) => {
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        const method = config.method?.toLowerCase();
        if (["post", "put", "patch", "delete"].includes(method)) {
            const csrfToken = getCsrfToken();
            if (csrfToken && !config.headers["X-XSRF-TOKEN"]) {
                config.headers["X-XSRF-TOKEN"] = csrfToken;
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export const getApiErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
    if (!error) return fallback;
    const status = error.response?.status;
    const serverMessage = error.response?.data?.message;

    if (serverMessage) return serverMessage;
    if (status === 401) return "Your session has expired. Please sign in again.";
    if (status === 403) return "You do not have permission to perform this action.";
    if (status === 404) return "The requested resource was not found.";
    if (status >= 500) return "Server error occurred. Please try again later.";
    if (error.code === "ERR_NETWORK") return "Unable to connect to the server. Please check your connection.";

    return fallback;
};

api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !originalRequest.url?.includes("/api/auth/")
        ) {
            originalRequest._retry = true;

            try {
                if (!refreshPromise) {
                    refreshPromise = refreshClient
                        .post(
                            "/api/auth/refresh",
                            {},
                            {
                                headers: {
                                    "X-XSRF-TOKEN": getCsrfToken()
                                }
                            }
                        )
                        .then((response) => {
                            const newToken = response.data.accessToken;
                            setAccessToken(newToken);
                            return newToken;
                        })
                        .finally(() => {
                            refreshPromise = null;
                        });
                }

                const newToken = await refreshPromise;

                originalRequest.headers.Authorization = `Bearer ${newToken}`;

                return api(originalRequest);
            } catch (refreshError) {
                setAccessToken(null);
                window.dispatchEvent(new Event("fintrack:unauthorized"));

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
