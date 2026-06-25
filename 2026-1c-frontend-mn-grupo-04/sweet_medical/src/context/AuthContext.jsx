import React, { createContext, useContext, useState } from 'react';
import { loginUsuario, registrarUsuario } from '../services/authService';
import { guardarSesion, cerrarSesion, obtenerUsuario } from '../services/sessionService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(obtenerUsuario());
    const [notificaciones, setNotificaciones] = useState([]);

    // Fusiona usuario (id, nombreUsuario, tipoUsuario) + perfil (nombre, dni/matricula, etc.)
    // en un solo objeto, para minimizar roturas en componentes que esperaban la forma del mock.
    const construirUsuarioCompleto = (usuarioBack, perfil) => {
        return {
            ...perfil,
            ...usuarioBack,
<<<<<<< Updated upstream
            perfilId: perfil.id,
=======
            _id: perfil?._id || perfil?.id || usuarioBack?._id || usuarioBack?.id,
>>>>>>> Stashed changes
            rol: usuarioBack.tipoUsuario, // alias temporal de compatibilidad
        };
    };

    const login = (nombreUsuario, password) => {
        return loginUsuario(nombreUsuario, password).then(({ token, usuario: usuarioBack, perfil }) => {
            const usuarioCompleto = construirUsuarioCompleto(usuarioBack, perfil);
            guardarSesion({ token, usuario: usuarioCompleto });
            setUsuario(usuarioCompleto);
            return usuarioCompleto;
        });
    };

    const registrar = (datos) => {
        return registrarUsuario(datos).then(({ token, usuario: usuarioBack, perfil }) => {
            const usuarioCompleto = construirUsuarioCompleto(usuarioBack, perfil);
            guardarSesion({ token, usuario: usuarioCompleto });
            setUsuario(usuarioCompleto);
            return usuarioCompleto;
        });
    };

    const logout = () => {
        cerrarSesion();
        setUsuario(null);
        setNotificaciones([]);
    };

    const marcarNotificacionComoLeida = (id) => {
        setNotificaciones(prev => prev.map(n => n.id === id ? { ...n, leida: true } : n));
        // TODO: Hacer integracion con el back
    };

    const marcarTodasComoLeidas = () => {
        setNotificaciones(prev => prev.map(n => ({ ...n, leida: true })));
        // TODO: Hacer integracion con el back
    };

    const valor = {
        usuario,
        login,
        registrar,
        logout,
        notificaciones,
        marcarNotificacionComoLeida,
        marcarTodasComoLeidas
    };

    return (
      <AuthContext.Provider value={valor}>
          {children}
      </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
