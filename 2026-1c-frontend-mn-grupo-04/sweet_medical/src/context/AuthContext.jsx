import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUsuario, registrarUsuario } from '../services/authService';
import { guardarSesion, cerrarSesion, obtenerUsuario } from '../services/sessionService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [notificaciones, setNotificaciones] = useState([]);

    // Verificamos la sesión inicial cuando la app arranca o se recarga (F5)
    useEffect(() => {
        obtenerUsuario()
            .then((data) => {
                setUsuario(data);
                setCargando(false);
            })
            .catch(() => {
                setUsuario(null);
                setCargando(false);
            });
    }, []);

    const construirUsuarioCompleto = (usuarioBack, perfil) => {
        return {
            ...perfil,
            ...usuarioBack,
            perfilId: perfil.id,
            _id: perfil?._id || perfil?.id || usuarioBack?._id || usuarioBack?.id,
            rol: usuarioBack.tipoUsuario,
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

    // Si todavía estamos esperando la respuesta del back para saber si hay sesión,
    // mostramos una pantalla de carga para evitar que ProtectedRoute se rompa.
    if (cargando) {
        return (
            <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <h3>Cargando sesión...</h3>
            </div>
        );
    }

    return (
        <AuthContext.Provider value={valor}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);