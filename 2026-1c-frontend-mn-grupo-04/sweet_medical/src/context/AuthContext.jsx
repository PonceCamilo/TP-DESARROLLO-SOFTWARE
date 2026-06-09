import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Usuarios hardcodeados
export const USUARIOS = [
    {
        id: 1,
        dni: '12345678',
        password: 'password',
        nombre: 'Carlos Pérez',
        rol: 'PACIENTE',
        plan: 'Plan Básico',
        obraSocial: 'OSDE 210',
    },
    {
        id: 2,
        dni: '87654321',
        password: 'password',
        nombre: 'Dr. Martín González',
        rol: 'MEDICO',
        especialidad: 'Cardiología',
        sede: 'Sede Centro',
    },
];

export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(null);

    const login = (dni, password) => {
        const encontrado = USUARIOS.find(
            (u) => u.dni === dni && u.password === password
        );
        if (encontrado) {
            setUsuario(encontrado);
            return encontrado;
        }
        return null;
    };

    const logout = () => setUsuario(null);

    return (
        <AuthContext.Provider value={{ usuario, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
