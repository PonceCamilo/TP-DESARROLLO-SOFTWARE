import api from '../utils/api';


const notificacionesService = {


    obtenerNoLeidas: (nombreUsuario) => {
        return api.get(`/notificaciones/${nombreUsuario}`)
            .then(response => response.data)
            .catch(error => {
                console.error(`Error obteniendo notificaciones no leídas de ${nombreUsuario}:`, error);
                throw error;
            });
    },

    obtenerLeidas: (nombreUsuario) => {
        return api.get(`/notificaciones/leidas/${nombreUsuario}`)
            .then(response => response.data)
            .catch(error => {
                console.error(`Error obteniendo notificaciones leídas de ${nombreUsuario}:`, error);
                throw error;
            });
    },


    obtenerTodas: (nombreUsuario) => {
        return Promise.all([
            notificacionesService.obtenerNoLeidas(nombreUsuario),
            notificacionesService.obtenerLeidas(nombreUsuario),
        ]).then(([noLeidas, leidas]) => {
            return [...noLeidas, ...leidas].sort(
                (a, b) => new Date(b.fecha) - new Date(a.fecha)
            );
        });
    },


    marcarComoLeida: (idNotificacion) => {
        return api.patch(`/notificaciones/${idNotificacion}`)
            .then(response => response.data)
            .catch(error => {
                console.error(`Error marcando notificación ${idNotificacion} como leída:`, error);
                throw error;
            });
    },


    crearNotificacion: (destinatario, mensaje) => {
        return api.post('/notificaciones', { destinatario, mensaje })
            .then(response => response.data)
            .catch(error => {
                console.error('Error creando notificación:', error);
                throw error;
            });
    },

};

export default notificacionesService;