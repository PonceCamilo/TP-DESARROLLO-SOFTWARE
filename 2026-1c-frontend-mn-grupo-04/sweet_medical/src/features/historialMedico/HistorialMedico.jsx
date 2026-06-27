import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import turnosService from '../../services/turnosService';
import {
    FaCalendarAlt, FaClock, FaMapMarkerAlt,
    FaUserInjured, FaIdCard, FaStethoscope,
    FaHistory, FaSearch, FaTimes, FaBan,
} from 'react-icons/fa';
import './HistorialMedico.css';
import '../misTurnos/MisTurnos.css';

const TABS = [
    { key: 'TODOS',     label: 'Todos' },
    { key: 'REALIZADO', label: 'Realizados' },
    { key: 'CANCELADO', label: 'Cancelados' },
];

export default function HistorialMedico() {
    const { usuario } = useAuth();

    const [turnos, setTurnos]           = useState([]);
    const [cargando, setCargando]       = useState(true);
    const [error, setError]             = useState(null);
    const [tabActiva, setTabActiva]     = useState('TODOS');
    const [filtroPaciente, setFiltroPaciente] = useState('');

    useEffect(() => {
        if (!usuario?.perfilId) return;

        setCargando(true);
        setError(null);
        let isMounted = true;

        turnosService.obtenerHistorialMedico(usuario.perfilId)
            .then(data => {
                if (isMounted) {
                    setTurnos(data);
                    setCargando(false);
                }
            })
            .catch(err => {
                if (isMounted) {
                    console.error('Error cargando historial médico:', err);
                    setError('No se pudo cargar el historial. Intentá de nuevo más tarde.');
                    setCargando(false);
                }
            });

        return () => { isMounted = false; };
    }, [usuario?.perfilId]);

    const formatearFecha = (str) => {
        if (!str) return '—';
        return new Date(str).toLocaleDateString('es-AR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
        });
    };

    const formatearHora = (str) => {
        if (!str) return '—';
        return new Date(str).toLocaleTimeString('es-AR', {
            hour: '2-digit', minute: '2-digit',
        });
    };

    const contadorPorEstado = (key) =>
        turnos.filter(t => key === 'TODOS' || t.estado === key).length;

    const turnosFiltrados = turnos.filter(turno => {
        const matchTab      = tabActiva === 'TODOS' || turno.estado === tabActiva;
        const busqueda      = filtroPaciente.toLowerCase();
        const matchPaciente = !filtroPaciente ||
            turno.paciente?.nombre?.toLowerCase().includes(busqueda) ||
            turno.paciente?.dni?.includes(filtroPaciente);
        return matchTab && matchPaciente;
    });

    const obtenerMotivoCancelacion = (turno) => {
        if (turno.motivoCancelacion) return turno.motivoCancelacion;
        if (Array.isArray(turno.historialEstados)) {
            const cambio = [...turno.historialEstados]
                .reverse()
                .find(h => h.estado === 'CANCELADO');
            return cambio?.motivo ?? null;
        }
        return null;
    };

    return (
        <div className="historial-med-container">

            <header className="mis-turnos-header">
                <h2>Historial de Turnos</h2>
                <p>Todos los turnos de su agenda médica, del más reciente al más antiguo.</p>
            </header>

            <div className="historial-med-tabs">
                {TABS.map(tab => (
                    <button
                        key={tab.key}
                        className={`historial-med-tab tab-${tab.key.toLowerCase()} ${tabActiva === tab.key ? 'active' : ''}`}
                        onClick={() => setTabActiva(tab.key)}
                    >
                        {tab.label}
                        {!cargando && (
                            <span className="tab-badge">{contadorPorEstado(tab.key)}</span>
                        )}
                    </button>
                ))}
            </div>

            <div className="historial-med-search-wrapper">
                <FaSearch className="filtro-icon" />
                <input
                    type="text"
                    className="filtro-input"
                    placeholder="Buscar por paciente o DNI..."
                    value={filtroPaciente}
                    onChange={(e) => setFiltroPaciente(e.target.value)}
                />
                {filtroPaciente && (
                    <button className="filtro-clear-btn" onClick={() => setFiltroPaciente('')}>
                        <FaTimes />
                    </button>
                )}
            </div>

            <div className="turnos-list">
                {cargando ? (
                    Array(3).fill(0).map((_, idx) => (
                        <div key={idx} className="turno-card skeleton">
                            <div className="skeleton-line title"></div>
                            <div className="skeleton-line body"></div>
                        </div>
                    ))
                ) : error ? (
                    <div className="no-turnos">
                        <FaHistory style={{ fontSize: '2.5rem', opacity: 0.25, marginBottom: '0.75rem' }} />
                        <p>{error}</p>
                    </div>
                ) : turnosFiltrados.length === 0 ? (
                    <div className="no-turnos">
                        <FaHistory style={{ fontSize: '2.5rem', opacity: 0.25, marginBottom: '0.75rem' }} />
                        <p>No hay turnos que coincidan con la búsqueda.</p>
                    </div>
                ) : (
                    turnosFiltrados.map(turno => {
                        const esRealizado = turno.estado === 'REALIZADO';
                        const motivo = obtenerMotivoCancelacion(turno);
                        return (
                            <div key={turno.idTurno} className={`turno-card status-${turno.estado.toLowerCase()}`}>
                                <div className="turno-card-body">

                                    <div className="doctor-info">
                                        <FaUserInjured className="icon-md" />
                                        <div>
                                            <h3>{turno.paciente?.nombre || 'Paciente no registrado'}</h3>
                                            <span className="insignia-especialidad">
                                                <FaIdCard style={{ marginRight: '0.3rem' }} />
                                                DNI {turno.paciente?.dni || '—'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="detalles-turno">
                                        <p><FaStethoscope /> {turno.practica?.nombre}</p>
                                        <p><FaCalendarAlt /> {formatearFecha(turno.fechaHoraInicio)}</p>
                                        <p><FaClock /> {formatearHora(turno.fechaHoraInicio)} hs</p>
                                        <p><FaMapMarkerAlt /> {turno.sede?.nombre || '—'}</p>
                                    </div>

                                    {!esRealizado && motivo && (
                                        <div className="motivo-cancelacion-box">
                                            <FaBan style={{ marginRight: '0.4rem' }} />
                                            <strong>Motivo:</strong> {motivo}
                                        </div>
                                    )}
                                </div>

                                <div className={`turno-card-badge ${esRealizado ? 'badge-realizado' : 'badge-cancelado'}`}>
                                    {esRealizado ? 'Realizado' : 'Cancelado'}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}