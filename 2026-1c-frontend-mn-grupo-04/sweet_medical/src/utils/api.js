import axios from 'axios';

const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL, // debe ser el 3000
    headers: { 'Content-Type': 'application/json'},
    timeout: 10000,
});

// Interceptor de request - agregar token si existe
api.interceptors.request.use(
    async config => {
        const usuario = localStorage.getItem('username')

        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }

        if (usuario) {
            config.headers['X-User'] = usuario;
            if (!localStorage.getItem('username')) {
                localStorage.setItem('username', usuario);
            }
        }

        // Simular delay de red (1000ms) para apreciar los skeletons en GET requests
        if (config.method === 'get') {
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        return config;
    },
    error => Promise.reject(error)
);

// Interceptor de response - manejar errores globalmente
api.interceptors.response.use(
    response => response,
    error => {
        // Si es error de no autorizado, limpiar y redirigir
        if (error.response?.status === 401) {
            localStorage.removeItem('authToken');
            localStorage.removeItem('username');
            // Cuando tengamos ruta de login:
            // window.location.href = '/login';
        }

        // Log de errores para debugging
        console.error('API Error:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });

        return Promise.reject(error);
    }
);

export default api;
