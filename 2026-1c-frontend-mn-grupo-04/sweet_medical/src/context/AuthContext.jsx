import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * Context para manejar el estado global de autenticación
 */
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [autenticado, setAutenticado] = useState(false);
  const [cargando, setCargando] = useState(true);

  // Verificar si hay sesión guardada al montar el componente
  useEffect(() => {
    const usuarioGuardado = localStorage.getItem('usuario');
    const tokenGuardado = localStorage.getItem('authToken');

    if (usuarioGuardado && tokenGuardado) {
      try {
        setUsuario(JSON.parse(usuarioGuardado));
        setAutenticado(true);
      } catch (error) {
        console.error('Error al restaurar sesión:', error);
        limpiarSesion();
      }
    }
    setCargando(false);
  }, []);

  const login = (usuarioData, token) => {
    setUsuario(usuarioData);
    setAutenticado(true);
    localStorage.setItem('usuario', JSON.stringify(usuarioData));
    localStorage.setItem('authToken', token);
  };

  const logout = () => {
    limpiarSesion();
  };

  const limpiarSesion = () => {
    setUsuario(null);
    setAutenticado(false);
    localStorage.removeItem('usuario');
    localStorage.removeItem('authToken');
  };

  const value = {
    usuario,
    autenticado,
    cargando,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook para usar el contexto de autenticación
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};

