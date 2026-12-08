import React from 'react';
import { FaBell, FaCheckDouble, FaCheck } from 'react-icons/fa';
import { useNotificaciones } from '../../context/NotificacionesContext';
import { formatearFecha } from '../../utils/formatters';
import PageHeader from '../../components/pageHeader/PageHeader.jsx';
import './Notificaciones.css';

export default function Notificaciones() {

    const { notificaciones, marcarTodasComoLeidas, marcarNotificacionComoLeida } = useNotificaciones();

    const hayNoLeidas = notificaciones.some(n => !n.leida);

    return (
        <div className="notificaciones-container">
            <PageHeader
                className="notificaciones-header"
                titulo="Centro de Notificaciones"
                subtitulo="Aquí encontrarás todas las actualizaciones sobre tus turnos y cuenta."
            />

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
                    <div
                        key={notificacion.id}
                        className={`notificacion-item ${!notificacion.leida ? 'no-leida' : ''}`}
                    >
                        <div className="notificacion-icon">
                            <FaBell />
                        </div>
                        <div className="notificacion-body">
                            <p className="notificacion-texto">{notificacion.mensaje}</p>
                            <span className="notificacion-fecha">{formatearFecha(notificacion.fecha)}</span>
                        </div>
                        {!notificacion.leida && (
                            <button
                                className="btn-marcar-una-leida"
                                title="Marcar como leída"
                                onClick={() => marcarNotificacionComoLeida(notificacion.id)}
                            >
                                <FaCheck /> Marcar como leída
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}