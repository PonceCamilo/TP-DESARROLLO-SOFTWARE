import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCalendarCheck, FaUserInjured, FaClock } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import turnosService from '../../services/turnosService';
import './HomeMedico.css';

const formatFecha = (fechaStr) => {
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString('es-AR', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
    }).toUpperCase();
};

const HomeMedico = () => {
    const navigate = useNavigate();
    const { usuario } = useAuth();

    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);

    const cargarTurnos = useCallback(() => {
        if (!usuario?.perfilId) return;
        setCargando(true);
        turnosService.obtenerTurnosDeMedico(usuario.perfilId)
            .then(data => {
                const activos = data
                    .filter(t => t.estado === 'RESERVADO' || t.estado === 'CONFIRMADO')
                    .sort((a, b) => new Date(a.fechaHoraInicio) - new Date(b.fechaHoraInicio));
                setTurnos(activos);
            })
            .catch(err => console.error('Error al cargar turnos:', err))
            .finally(() => setCargando(false));
    }, [usuario?.perfilId]);

    useEffect(() => {
        cargarTurnos();
    }, [cargarTurnos]);

    const hoy = new Date().toDateString();

    const turnosHoy = turnos.filter(t => new Date(t.fechaHoraInicio).toDateString() === hoy);

    const pacientesHoy = new Set(
        turnosHoy.map(t => t.paciente?.dni).filter(Boolean)
    ).size;

    const proximoTurno = turnos[0]
        ? new Date(turnos[0].fechaHoraInicio).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
        : '—';

    const turnosProximos = turnos.slice(0, 5);

    return (
        <div className="home-medico-container">
            <div className="home-medico-header">
                <h2 className="home-medico-greeting">
                    ¡Bienvenido/a, {usuario?.nombre}!
                </h2>
            </div>

            <div className="home-medico-stats">
                <div className="stat-card">
                    <FaCalendarCheck className="stat-icon" />
                    <div>
                        <p className="stat-value">
                            {cargando ? (
                                <span className="skeleton-line" style={{ display: 'inline-block', width: '35px', height: '2rem', verticalAlign: 'middle' }}></span>
                            ) : (
                                turnos.length
                            )}
                        </p>
                        <p className="stat-label">Turnos próximos</p>
                    </div>
                </div>
                <div className="stat-card">
                    <FaUserInjured className="stat-icon" />
                    <div>
                        <p className="stat-value">
                            {cargando ? (
                                <span className="skeleton-line" style={{ display: 'inline-block', width: '35px', height: '2rem', verticalAlign: 'middle' }}></span>
                            ) : (
                                pacientesHoy
                            )}
                        </p>
                        <p className="stat-label">Pacientes hoy</p>
                    </div>
                </div>
                <div className="stat-card">
                    <FaClock className="stat-icon" />
                    <div>
                        <p className="stat-value">
                            {cargando ? (
                                <span className="skeleton-line" style={{ display: 'inline-block', width: '60px', height: '2rem', verticalAlign: 'middle' }}></span>
                            ) : (
                                proximoTurno
                            )}
                        </p>
                        <p className="stat-label">Próximo turno</p>
                    </div>
                </div>
            </div>

            <section className="home-medico-section">
                <h3 className="home-medico-section-title">Próximos Turnos</h3>
                <div className="turnos-medico-list">
                    {cargando ? (
                        <>
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="turno-medico-card skeleton" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                    <div className="turno-medico-fecha" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', minWidth: '80px' }}>
                                        <div className="skeleton-line" style={{ width: '70px', height: '0.9rem' }}></div>
                                        <div className="skeleton-line" style={{ width: '50px', height: '0.75rem' }}></div>
                                    </div>
                                    <div className="turno-medico-info" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
                                        <div className="skeleton-line" style={{ width: '130px', height: '1.1rem' }}></div>
                                        <div className="skeleton-line" style={{ width: '90px', height: '0.8rem' }}></div>
                                    </div>
                                </div>
                            ))}
                        </>
                    ) : turnosProximos.length === 0 ? (
                        <p className="sin-turnos">No tenés turnos próximos.</p>
                    ) : (
                        turnosProximos.map((turno) => (
                            <div key={turno.idTurno} className="turno-medico-card">
                                <div className="turno-medico-fecha">
                                    <span className="turno-fecha-text">{formatFecha(turno.fechaHoraInicio)}</span>
                                    <span className="turno-hora-text">
                                        {new Date(turno.fechaHoraInicio).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <div className="turno-medico-info">
                                    <p className="turno-practica">{turno.paciente?.nombre || 'Paciente'}</p>
                                    <p className="turno-sede">{turno.sede?.nombre || 'Sede Central'}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </section>

            <section className="home-medico-section">
                <h3 className="home-medico-section-title">Acciones Rápidas</h3>
                <div className="acciones-medico-grid">
                    <div className="accion-medico-card" onClick={() => navigate('/app/medico/mis-turnos')}>
                        <FaCalendarCheck className="accion-medico-icon" />
                        <span className="accion-medico-label">Mis Turnos</span>
                        <span className="accion-medico-arrow">›</span>
                    </div>
                    <div className="accion-medico-card" onClick={() => navigate('/app/medico/historial-pacientes')}>
                        <FaUserInjured className="accion-medico-icon" />
                        <span className="accion-medico-label">Historial de Pacientes</span>
                        <span className="accion-medico-arrow">›</span>
                    </div>
                    <div className="accion-medico-card" onClick={() => navigate('/app/medico/disponibilidades')}>
                        <FaClock className="accion-medico-icon" />
                        <span className="accion-medico-label">Mis Disponibilidades</span>
                        <span className="accion-medico-arrow">›</span>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomeMedico;