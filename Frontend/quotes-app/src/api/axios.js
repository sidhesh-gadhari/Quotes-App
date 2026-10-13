import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000/api/v1',
    withCredentials: true
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Automatically catch 401 Unauthorized responses to purge invalid tokens and redirect to login
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');

            // Don't redirect in loop if already on public authentication routes or viewing a public quote
            const path = window.location.pathname;
            const isPublicRoute = 
                path === '/login' || 
                path === '/register' || 
                path === '/' || 
                path === '/privacy' || 
                path === '/terms' || 
                path === '/cookies' || 
                path.startsWith('/share/quote/');

            if (!isPublicRoute) {
                window.location.href = '/login?expired=true';
            }
        }
        return Promise.reject(error);
    }
);

export default api;