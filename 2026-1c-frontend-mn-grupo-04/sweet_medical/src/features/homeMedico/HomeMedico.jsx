import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCalendarCheck, FaUserInjured, FaClock, FaStethoscope } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { mockTurnosDisponibles } from '../../mockdata/turnosData.js';
import './HomeMedico.css';

const formatFecha = (fechaStr) => {
    const fecha = new Date(fechaStr + 'T00:00:00');
    return fecha.toLocaleDateString('es-AR', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
    }).toUpperCase();
};

const HomeMedico = () => {
    const navigate = useNavigate();
    const { usuario } = useAuth();

    // Turnos del médico logueado (medicoId: 1 = Dr. Martín González)
    const turnosMedico = mockTurnosDisponibles.filter((t) => t.medicoId === 1);

    return (
        <div className="home-medico-container">
            <div className="home-medico-header">
                <h2 className="home-medico-greeting">
                    ¡Bienvenido/a, {usuario?.nombre}!
                </h2>
                <span className="home-medico-badge">{usuario?.especialidad}</span>
            </div>

            <div className="home-medico-stats">
                <div className="stat-card">
                    <FaCalendarCheck className="stat-icon" />
                    <div>
                        <p className="stat-value">{turnosMedico.length}</p>
                        <p className="stat-label">Turnos próximos</p>
                    </div>
                </div>
                <div className="stat-card">
                    <FaUserInjured className="stat-icon" />
                    <div>
                        <p className="stat-value">3</p>
                        <p className="stat-label">Pacientes hoy</p>
                    </div>
                </div>
                <div className="stat-card">
                    <FaClock className="stat-icon" />
                    <div>
                        <p className="stat-value">09:00</p>
                        <p className="stat-label">Próximo turno</p>
                    </div>
                </div>
            </div>

            <section className="home-medico-section">
                <h3 className="home-medico-section-title">Próximos Turnos</h3>
                <div className="turnos-medico-list">
                    {turnosMedico.length === 0 ? (
                        <p className="sin-turnos">No tenés turnos próximos.</p>
                    ) : (
                        turnosMedico.map((turno) => (
                            <div key={turno.id} className="turno-medico-card">
                                <div className="turno-medico-fecha">
                                    <span className="turno-fecha-text">{formatFecha(turno.fecha)}</span>
                                    <span className="turno-hora-text">{turno.hora}</span>
                                </div>
                                <div className="turno-medico-info">
                                    <p className="turno-practica">{turno.practica}</p>
                                    <p className="turno-sede">{turno.sede}</p>
                                </div>
                                <span className={`turno-cobertura cobertura-${turno.cobertura.replace(' ', '-')}`}>
                  {turno.cobertura}
                </span>
                            </div>
                        ))
                    )}
                </div>
            </section>

            <section className="home-medico-section">
                <h3 className="home-medico-section-title">Acciones Rápidas</h3>
                <div className="acciones-medico-grid">
                    <div className="accion-medico-card" onClick={() => navigate('/app/mis-turnos')}>
                        <FaCalendarCheck className="accion-medico-icon" />
                        <span className="accion-medico-label">Ver Mis Turnos</span>
                        <span className="accion-medico-arrow">›</span>
                    </div>
                    <div className="accion-medico-card" onClick={() => navigate('/app/historial')}>
                        <FaUserInjured className="accion-medico-icon" />
                        <span className="accion-medico-label">Historial de Pacientes</span>
                        <span className="accion-medico-arrow">›</span>
                    </div>
                    <div className="accion-medico-card" onClick={() => navigate('/app/sedes')}>
                        <FaStethoscope className="accion-medico-icon" />
                        <span className="accion-medico-label">Mis Sedes</span>
                        <span className="accion-medico-arrow">›</span>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomeMedico;
