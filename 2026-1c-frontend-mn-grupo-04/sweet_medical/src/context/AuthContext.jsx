import React, { createContext, useContext, useState, useEffect } from 'react';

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

// --- Datos simulados de notificaciones ---
const mockNotificaciones = [
    { id: 1, texto: 'Tu turno con el Dr. González ha sido confirmado para el 10/06 a las 09:00.', leida: false, fecha: '2026-06-08' },
    { id: 2, texto: 'Recordatorio: Tienes un turno mañana con la Dra. Fernández.', leida: false, fecha: '2026-06-10' },
    { id: 3, texto: 'El Dr. Sosa ha cancelado tu turno del 15/06. Por favor, reprograma tu cita.', leida: true, fecha: '2026-06-05' },
    { id: 4, texto: 'Nuevos resultados de laboratorio disponibles en tu historial.', leida: true, fecha: '2026-06-01' },
];

export const AuthProvider = ({ children }) => {
    // 1. Inicializamos el estado desde sessionStorage para que persista al recargar
    const [usuario, setUsuario] = useState(() => {
        try {
            const storedUser = sessionStorage.getItem('usuario');
            return storedUser ? JSON.parse(storedUser) : null;
        } catch (error) {
            return null;
        }
    });

    const [notificaciones, setNotificaciones] = useState(() => {
        try {
            const storedNotificaciones = sessionStorage.getItem('notificaciones');
            return storedNotificaciones ? JSON.parse(storedNotificaciones) : [];
        } catch (error) {
            return [];
        }
    });

    // 2. Efecto para guardar el usuario en sessionStorage cada vez que cambie
    useEffect(() => {
        if (usuario) {
            sessionStorage.setItem('usuario', JSON.stringify(usuario));
        } else {
            sessionStorage.removeItem('usuario');
        }
    }, [usuario]);

    // 3. Efecto para guardar las notificaciones en sessionStorage cada vez que cambien
    useEffect(() => {
        if (usuario) {
            sessionStorage.setItem('notificaciones', JSON.stringify(notificaciones));
        } else {
            sessionStorage.removeItem('notificaciones');
        }
    }, [notificaciones, usuario]);


    const login = (dni, password) => {
        const encontrado = USUARIOS.find(
            (u) => u.dni === dni && u.password === password
        );
        if (encontrado) {
            setUsuario(encontrado);
            setNotificaciones(mockNotificaciones); // Carga las notificaciones iniciales al hacer login
            return encontrado;
        }
        return null;
    };

    const logout = () => {
        setUsuario(null);
        setNotificaciones([]);
        // Los useEffect se encargarán de limpiar el sessionStorage
    };

    const marcarNotificacionComoLeida = (id) => {
        setNotificaciones(notificaciones.map(n => 
            n.id === id ? { ...n, leida: true } : n
        ));
    };

    const marcarTodasComoLeidas = () => {
        setNotificaciones(notificaciones.map(n => ({ ...n, leida: true })));
    };

    const valor = {
        usuario,
        login,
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
