
import api, { getCsrfToken } from "./axiosConfig";

export const initializeCsrf = async () => {
    const response = await api.get("/api/auth/csrf");
    return response.data;
};

export const registerUser = async (userData) => {
    const response = await api.post("/api/auth/register", userData);
    return response.data;
};

export const loginUser = async (credentials) => {
    const response = await api.post("/api/auth/login", credentials);
    return response.data;
};

export const refreshSession = async () => {
    const response = await api.post(
        "/api/auth/refresh",
        {},
        {
            headers: {
                "X-XSRF-TOKEN": getCsrfToken()
            }
        }
    );

    return response.data;
};

export const logoutUser = async () => {
    return api.post(
        "/api/auth/logout",
        {},
        {
            headers: {
                "X-XSRF-TOKEN": getCsrfToken()
            }
        }
    );
};
