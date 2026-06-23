import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

const ProtectedRoute = ({ rolRequerido }) => {
  const { usuario } = useAuth();

  if (!usuario) {
    return <Navigate to="/" replace />;
  }

  if (rolRequerido && usuario.rol !== rolRequerido) {
    const rutaDestino = usuario.rol === 'MEDICO' ? '/app/medico' : '/app';
    return <Navigate to={rutaDestino} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;