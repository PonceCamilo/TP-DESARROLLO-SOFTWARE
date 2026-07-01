import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUserMd } from 'react-icons/fa';
import './Historial.css';
import '../misTurnos/MisTurnos.css';

export default function Historial() {
    const { usuario } = useAuth();
    const [pantallaActiva, setPantallaActiva] = useState('realizados');
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        if (!usuario?._id) return;
        setCargando(true);
        let isMounted = true;

        api.get(`/turnos?paciente=${usuario._id}&limit=100`)
            .then(res => {
                if (isMounted) {
                    const turnosRaw = res.data.data || [];
                    const turnosMapeados = turnosRaw.map((t, idx) => ({
                        id: t.idTurno || t._id,
                        medico: t.medico,
                        especialidad: t.especialidad?.nombre || t.especialidad || 'General',
                        practica: t.practica?.nombre || t.practica || 'Consulta',
                        fecha: t.fechaHoraInicio ? new Date(t.fechaHoraInicio).toLocaleDateString('es-AR', {
                            day: '2-digit', month: '2-digit', year: 'numeric'
                        }) : 'Fecha pendiente',
                        hora: t.fechaHoraInicio ? new Date(t.fechaHoraInicio).toLocaleTimeString('es-AR', {
                            hour: '2-digit', minute: '2-digit'
                        }) : 'Hora pendiente',
                        sede: t.sede?.nombre || 'Sede Central',
                        estadoReal: t.estado,
                        motivoCancelacion: t.historialEstados?.find(h => h.estado === 'CANCELADO')?.motivo || ''
                    }));
                    setTurnos(turnosMapeados);
                    setCargando(false);
                }
            })
            .catch(error => {
                console.error("Error al cargar el historial:", error);
                if (isMounted) {
                    setCargando(false);
                }
            });
        
        return () => { isMounted = false; }
    }, [usuario?._id]);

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