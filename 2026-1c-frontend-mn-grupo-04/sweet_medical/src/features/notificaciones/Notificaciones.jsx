import React from 'react';
import { FaBell, FaCheckDouble } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import './Notificaciones.css';

export default function Notificaciones() {
    // Obtenemos todo del contexto, ya no hay estado local de notificaciones
    const { notificaciones, marcarTodasComoLeidas, marcarNotificacionComoLeida } = useAuth();

    const hayNoLeidas = notificaciones.some(n => !n.leida);

    return (
        <div className="notificaciones-container">
            <header className="notificaciones-header">
                <h2>Centro de Notificaciones</h2>
                <p>Aquí encontrarás todas las actualizaciones sobre tus turnos y cuenta.</p>
            </header>

            <div className="notificaciones-actions">
                <button 
                    onClick={marcarTodasComoLeidas} // Usamos la función del contexto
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
                        onClick={() => marcarNotificacionComoLeida(notificacion.id)} // Marcamos de a una al hacer clic
                    >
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
        </div>
    );
}