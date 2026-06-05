/**
 * Configuración centralizada de la API
 */

const API_CONFIG = {
  // Base URL de la API
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',

  // Timeout en milisegundos
  timeout: 10000,

  // Headers por defecto
  headers: {
    'Content-Type': 'application/json',
  },

  // Endpoints de la API
  endpoints: {
    turnos: '/turnos',
    medicos: '/medicos',
    sedes: '/sedes',
    especialidades: '/especialidades',
    usuarios: '/usuarios',
    pacientes: '/pacientes',
    disponibilidades: '/disponibilidades',
    notificaciones: '/notificaciones',
  },
};

export default API_CONFIG;

