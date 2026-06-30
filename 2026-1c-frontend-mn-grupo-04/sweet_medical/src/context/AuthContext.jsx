import React, { createContext, useContext, useState } from 'react';
import { loginUsuario, registrarUsuario } from '../services/authService';
import { guardarSesion, cerrarSesion, obtenerUsuario } from '../services/sessionService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(obtenerUsuario());

    // Fusiona usuario (id, nombreUsuario, tipoUsuario) + perfil (nombre, dni/matricula, etc.)
    // en un solo objeto, para minimizar roturas en componentes que esperaban la forma del mock.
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
    };

    const valor = {
        usuario,
        login,
        registrar,
        logout,
    };

    return (
        <AuthContext.Provider value={valor}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);