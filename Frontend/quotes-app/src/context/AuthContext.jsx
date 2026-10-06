import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const isAuthenticated = !!user;

    /**
     * Reusable session synchronization worker.
     * Only impacts state if a definitive 401 response is acknowledged.
     */
    const restoreSession = useCallback(async () => {
        try {
            const response = await api.get('/auth/session');
            const userData = response.data?.data;
            if (userData) {
                if (userData.token) {
                    localStorage.setItem('token', userData.token);
                }
                localStorage.setItem('user', JSON.stringify(userData));
                setUser(userData);
                return { success: true, user: userData };
            }

            // Fallback to cached user if cross-site cookies are blocked by browser
            const savedUser = localStorage.getItem('user');
            if (savedUser) {
                try {
                    const parsed = JSON.parse(savedUser);
                    setUser(parsed);
                    return { success: true, user: parsed };
                } catch (e) {}
            }

            setUser(null);
            return { success: false, user: null };
        } catch (error) {
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                setUser(null);
                return { success: false, user: null };
            }

            const savedUser = localStorage.getItem('user');
            if (savedUser) {
                try {
                    const parsed = JSON.parse(savedUser);
                    setUser(parsed);
                    return { success: true, user: parsed };
                } catch (e) {}
            }
            throw error.response?.data || { message: 'Network connection failure while verifying session.' };
        } finally {
            setLoading(false);
        }
    }, []);

    const signup = useCallback(async (credentials) => {
        try {
            const response = await api.post('/auth/signup', credentials);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Registration failed due to a network error.' };
        }
    }, []);

    const login = useCallback(async (credentials) => {
        try {
            const response = await api.post('/auth/login', credentials);
            const userData = response.data?.data;
            if (userData) {
                if (userData.token) {
                    localStorage.setItem('token', userData.token);
                }
                localStorage.setItem('user', JSON.stringify(userData));
                setUser(userData);
                return { success: true, user: userData };
            }
            return restoreSession();
        } catch (error) {
            throw error.response?.data || { message: 'Authentication failed due to a network error.' };
        }
    }, [restoreSession]);

    const logout = useCallback(async () => {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            // Drop state regardless of server response
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setUser(null);
            return { success: true };
        }
    }, []);

    const startGoogleLogin = useCallback((role = 'Viewer', mode = 'login') => {
        const backendBaseUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000/api/v1';
        window.location.href = `${backendBaseUrl}/auth/google?role=${role}&mode=${mode}`;
    }, []);

    // Simplified startup lifecycle hook: catches OAuth tokens and initializes session
    useEffect(() => {
        async function initializeAuthentication() {
            try {
                // Extract OAuth token if redirected from Google authentication
                const params = new URLSearchParams(window.location.search);
                const urlToken = params.get('token');
                if (urlToken) {
                    localStorage.setItem('token', urlToken);
                    params.delete('token');
                    const cleanSearch = params.toString();
                    const cleanUrl = window.location.pathname + (cleanSearch ? `?${cleanSearch}` : '') + window.location.hash;
                    window.history.replaceState({}, document.title, cleanUrl);
                }

                await restoreSession();
            } catch (error) {
                console.error('[Auth System Initialization Warning]:', error.message || error);
            }
        }

        initializeAuthentication();
    }, [restoreSession]);

    const updateSavedQuotes = useCallback((savedQuotes) => {
        setUser(prev => prev ? { ...prev, savedQuotes } : null);
    }, []);

    const updateUserFields = useCallback((fields) => {
        setUser(prev => prev ? { ...prev, ...fields } : null);
    }, []);

    const contextValue = {
        user,
        loading,
        isAuthenticated,
        restoreSession,
        signup,
        login,
        logout,
        startGoogleLogin,
        updateSavedQuotes,
        updateUserFields
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be executed within an active AuthProvider structure.');
    }
    return context;
}