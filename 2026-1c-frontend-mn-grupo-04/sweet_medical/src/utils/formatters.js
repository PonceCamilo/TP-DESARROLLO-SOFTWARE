// Helpers de formateo de fecha/hora en es-AR.
// Antes estaban copiados (con leves variantes) en Home, HomeMedico, Historial,
// HistorialMedico, HistorialPacientes, MisTurnosMedico y Notificaciones.

export const formatearFecha = (fechaHoraStr, fallback = 'Fecha pendiente') => {
    if (!fechaHoraStr) return fallback;
    return new Date(fechaHoraStr).toLocaleDateString('es-AR', {
        day: '2-digit', month: '2-digit', year: 'numeric'
    });
};

export const formatearHora = (fechaHoraStr, fallback = 'Hora pendiente') => {
    if (!fechaHoraStr) return fallback;
    return new Date(fechaHoraStr).toLocaleTimeString('es-AR', {
        hour: '2-digit', minute: '2-digit'
    });
};

// Variante usada en Home/HomeMedico: "LUN 10 JUN"
export const formatearFechaCorta = (fechaHoraStr, fallback = '') => {
    if (!fechaHoraStr) return fallback;
    return new Date(fechaHoraStr).toLocaleDateString('es-AR', {
        weekday: 'short', day: '2-digit', month: 'short',
    }).toUpperCase();
};
