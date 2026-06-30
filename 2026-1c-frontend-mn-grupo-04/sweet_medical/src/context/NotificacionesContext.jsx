import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import notificacionesService from '../services/notificacionesService';

const NotificacionesContext = createContext(null);

export const NotificacionesProvider = ({ children }) => {
    const { usuario } = useAuth();
    const [notificaciones, setNotificaciones] = useState([]);

    const cargarNotificaciones = useCallback((nombreUsuario) => {
        if (!nombreUsuario) {
            setNotificaciones([]);
            return Promise.resolve([]);
        }
        return notificacionesService.obtenerTodas(nombreUsuario)
            .then(lista => {
                setNotificaciones(lista);
                return lista;
            })
            .catch(error => {
                console.error('Error cargando notificaciones:', error);
                return [];
            });
    }, []);

    // Cada vez que cambia el usuario logueado (login, logout, refresh de página)
    // recargamos (o vaciamos) sus notificaciones automáticamente.
    useEffect(() => {
        cargarNotificaciones(usuario?.nombreUsuario);
    }, [usuario?.nombreUsuario, cargarNotificaciones]);

    const marcarNotificacionComoLeida = (id) => {
        // Optimista: la marcamos en pantalla ya mismo
        setNotificaciones(prev => prev.map(n => n.id === id ? { ...n, leida: true } : n));

        notificacionesService.marcarComoLeida(id).catch(error => {
            console.error('Error marcando notificación como leída:', error);
            // Revertimos si falló
            setNotificaciones(prev => prev.map(n => n.id === id ? { ...n, leida: false } : n));
        });
    };

    const marcarTodasComoLeidas = () => {
        const idsNoLeidas = notificaciones.filter(n => !n.leida).map(n => n.id);
        if (idsNoLeidas.length === 0) return;

        // Optimista
        setNotificaciones(prev => prev.map(n => ({ ...n, leida: true })));

        // El back no tiene un endpoint para marcar todas de una, así que
        // disparamos un PATCH por cada notificación no leída
        Promise.all(idsNoLeidas.map(id => notificacionesService.marcarComoLeida(id)))
            .catch(error => {
                console.error('Error marcando todas las notificaciones como leídas:', error);
                // Ante un error, recargamos del back para reflejar el estado real
                cargarNotificaciones(usuario?.nombreUsuario);
            });
    };

    const valor = {
        notificaciones,
        marcarNotificacionComoLeida,
        marcarTodasComoLeidas,
        cargarNotificaciones
    };

    return (
        <NotificacionesContext.Provider value={valor}>
            {children}
        </NotificacionesContext.Provider>
    );
};

export const useNotificaciones = () => useContext(NotificacionesContext);