import React, { useState, useEffect } from 'react';
import { FaBell, FaCheckDouble } from 'react-icons/fa';
import './Notificaciones.css';

// --- Datos simulados (luego vendrán de una API) ---
const mockNotificaciones = [
    { id: 1, texto: 'Tu turno con el Dr. González ha sido confirmado para el 10/06 a las 09:00.', leida: false, fecha: '2026-06-08' },
    { id: 2, texto: 'Recordatorio: Tienes un turno mañana con la Dra. Fernández.', leida: false, fecha: '2026-06-10' },
    { id: 3, texto: 'El Dr. Sosa ha cancelado tu turno del 15/06. Por favor, reprograma tu cita.', leida: true, fecha: '2026-06-05' }
];

export default function Notificaciones() {
    const [notificaciones, setNotificaciones] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        // Simulamos la carga de datos
        setTimeout(() => {
            setNotificaciones(mockNotificaciones);
            setCargando(false);
        }, 600);
    }, []);

    const marcarTodasComoLeidas = () => {
        const notificacionesActualizadas = notificaciones.map(n => ({ ...n, leida: true }));
        setNotificaciones(notificacionesActualizadas);
    };

    const hayNoLeidas = notificaciones.some(n => !n.leida);

    return (
        <div className="notificaciones-container">
            <header className="notificaciones-header">
                <h2>Centro de Notificaciones</h2>
                <p>Aquí encontrarás todas las actualizaciones sobre tus turnos y cuenta.</p>
            </header>

            {cargando ? (
                <div className="skeleton-box" style={{ height: '200px' }}></div>
            ) : (
                <>
                    <div className="notificaciones-actions">
                        <button
                            onClick={marcarTodasComoLeidas}
                            disabled={!hayNoLeidas}
                            className="btn-marcar-leidas"
                        >
                            <FaCheckDouble /> Marcar todas como leídas
                        </button>
                    </div>
                    <div className="notificaciones-list">
                        {notificaciones.map(notificacion => (
                            <div key={notificacion.id} className={`notificacion-item ${!notificacion.leida ? 'no-leida' : ''}`}>
                                <div className="notificacion-icon">
                                    <FaBell />
                                </div>
                                <div className="notificacion-body">
                                    <p className="notificacion-texto">{notificacion.texto}</p>
                                    <span className="notificacion-fecha">{new Date(notificacion.fecha).toLocaleDateString('es-AR')}</span>
                                </div>
                                {!notificacion.leida && <div className="punto-no-leido" title="No leído"></div>}
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}