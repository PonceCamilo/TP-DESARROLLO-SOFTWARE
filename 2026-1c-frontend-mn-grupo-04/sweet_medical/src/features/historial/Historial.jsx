import React, { useState, useEffect } from 'react';
import { getTurnosDisponibles } from '../../mockdata/turnosData';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUserMd } from 'react-icons/fa';
import './Historial.css';
import '../misTurnos/MisTurnos.css'; // Importamos los estilos de las tarjetas

export default function Historial() {
    const [pantallaActiva, setPantallaActiva] = useState('realizados'); // Por defecto muestra el historial
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        setCargando(true);
        let isMounted = true;

        getTurnosDisponibles()
            .then(todosLosTurnos => {
                if(isMounted){
                    const turnosMokeados = todosLosTurnos.map((t, idx) => ({
                        ...t,
                        id: t.id || `t-${idx}`,
                        estadoReal: idx % 3 === 0 ? 'RESERVADO' : idx % 3 === 1 ? 'REALIZADO' : 'CANCELADO',
                        motivoCancelacion: idx % 3 === 2 ? 'Superposición con otra actividad laboral.' : ''
                    }));
                    setTurnos(turnosMokeados);
                    setCargando(false);
                }
            })
            .catch(error => {
                console.error("Error al cargar el historial:", error);
                if(isMounted){
                    setCargando(false);
                }
            });
        
        return () => { isMounted = false; }
    }, []);

    const turnosFiltrados = turnos.filter(turno => {
        if (pantallaActiva === 'realizados') return turno.estadoReal === 'REALIZADO';
        if (pantallaActiva === 'cancelados') return turno.estadoReal === 'CANCELADO';
        return false;
    });

    return (
        <div className="historial-container">
            <header className="historial-header">
                <h2>Historial de Actividad</h2>
                <p>Consulte sus citas médicas pasadas y los turnos que fueron cancelados.</p>
            </header>

            <div className="tabs-container">
                <button
                    className={`tab-button ${pantallaActiva === 'realizados' ? 'active' : ''}`}
                    onClick={() => setPantallaActiva('realizados')}
                >
                    Historial Médico
                </button>
                <button
                    className={`tab-button ${pantallaActiva === 'cancelados' ? 'active' : ''}`}
                    onClick={() => setPantallaActiva('cancelados')}
                >
                    Turnos Cancelados
                </button>
                <div className={`tab-indicator-historial ${pantallaActiva}`} />
            </div>

            <div className="turnos-list">
                {cargando ? (
                    Array(3).fill(0).map((_, idx) => (
                        <div key={idx} className="turno-card skeleton">
                            <div className="skeleton-line title"></div>
                            <div className="skeleton-line body"></div>
                        </div>
                    ))
                ) : turnosFiltrados.length === 0 ? (
                    <div className="no-turnos">No se encontraron turnos en esta categoría.</div>
                ) : (
                    turnosFiltrados.map(turno => (
                        <div key={turno.id} className={`turno-card status-${turno.estadoReal.toLowerCase()}`}>
                            <div className="turno-card-body">
                                <div className="doctor-info">
                                    <FaUserMd className="icon-md" />
                                    <div>
                                        <h3>{turno.medico?.nombre || 'Médico de Cartilla'}</h3>
                                        <span className="insignia-especialidad">{turno.especialidad || 'General'}</span>
                                    </div>
                                </div>
                                <div className="detalles-turno">
                                    <p><FaCalendarAlt /> {turno.fecha || 'Fecha pendiente'}</p>
                                    <p><FaClock /> {turno.hora || 'Hora pendiente'} hs</p>
                                    <p><FaMapMarkerAlt /> {turno.sede || 'Sede Central'}</p>
                                </div>
                                {turno.estadoReal === 'CANCELADO' && turno.motivoCancelacion && (
                                    <div className="motivo-cancelacion-box">
                                        <strong>Motivo:</strong> {turno.motivoCancelacion}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}