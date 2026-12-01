
import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback
} from "react";

import {
    initializeCsrf,
    loginUser,
    registerUser,
    refreshSession,
    logoutUser
} from "../api/authApi";

import { setAccessToken } from "../api/axiosConfig";

const AuthContext = createContext(null);

let authenticationPromise = null;

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const saveAuth = useCallback((data) => {
        setAccessToken(data.accessToken);
        setUser(data.user);
        setIsAuthenticated(true);
    }, []);

    const login = async (credentials) => {
        const response = await loginUser(credentials);
        saveAuth(response);
        return response;
    };

    const register = async (userData) => {
        return registerUser(userData);
    };

    const logout = useCallback(async () => {
        try {
            await logoutUser();
        } catch {
            // Clear local auth state even if server logout fails
        } finally {
            setAccessToken(null);
            setUser(null);
            setIsAuthenticated(false);
        }
    }, []);

    useEffect(() => {
        const restoreAuthentication = async () => {
            try {
                if (!authenticationPromise) {
                    authenticationPromise = (async () => {
                        await initializeCsrf();
                        return refreshSession();
                    })().finally(() => {
                        authenticationPromise = null;
                    });
                }

                const response = await authenticationPromise;
                saveAuth(response);
            } catch {
                setAccessToken(null);
                setUser(null);
                setIsAuthenticated(false);
            } finally {
                setLoading(false);
            }
        };

        restoreAuthentication();
    }, [saveAuth]);

    useEffect(() => {
        const handleUnauthorized = () => {
            setAccessToken(null);
            setUser(null);
            setIsAuthenticated(false);
        };

        window.addEventListener(
            "fintrack:unauthorized",
            handleUnauthorized
        );

        return () => {
            window.removeEventListener(
                "fintrack:unauthorized",
                handleUnauthorized
            );
        };
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated,
                login,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
};
