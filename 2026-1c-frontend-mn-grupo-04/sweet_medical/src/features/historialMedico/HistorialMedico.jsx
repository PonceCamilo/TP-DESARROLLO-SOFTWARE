import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import turnosService from '../../services/turnosService';
import {
    FaUserInjured, FaIdCard, FaStethoscope,
    FaHistory, FaSearch, FaTimes,
} from 'react-icons/fa';
import { formatearFecha, formatearHora } from '../../utils/formatters';
import Turno from '../../components/turno/Turno.jsx';
import TurnoDetalle from '../../components/turno/TurnoDetalle.jsx';
import TurnoSkeleton from '../../components/turno/TurnoSkeleton.jsx';
import ListaTurnos from '../../components/ListaTurnos/ListaTurnos.jsx';
import PageHeader from '../../components/pageHeader/PageHeader.jsx';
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

            <PageHeader
                className="mis-turnos-header"
                titulo="Historial de Turnos"
                subtitulo="Todos los turnos de su agenda médica, del más reciente al más antiguo."
            />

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

            {cargando ? (
                <div className="turnos-list">
                    <TurnoSkeleton count={3} />
                </div>
            ) : error ? (
                <div className="turnos-list">
                    <div className="no-turnos">
                        <FaHistory style={{ fontSize: '2.5rem', opacity: 0.25, marginBottom: '0.75rem' }} />
                        <p>{error}</p>
                    </div>
                </div>
            ) : turnosFiltrados.length === 0 ? (
                <div className="turnos-list">
                    <div className="no-turnos">
                        <FaHistory style={{ fontSize: '2.5rem', opacity: 0.25, marginBottom: '0.75rem' }} />
                        <p>No hay turnos que coincidan con la búsqueda.</p>
                    </div>
                </div>
            ) : (
                <ListaTurnos>
                    {turnosFiltrados.map(turno => {
                        const esRealizado = turno.estado === 'REALIZADO';
                        const motivo = obtenerMotivoCancelacion(turno);
                        return (
                            <Turno
                                key={turno.idTurno}
                                turno={turno}
                                icon={<FaUserInjured className="icon-md" />}
                                titulo={turno.paciente?.nombre || 'Paciente no registrado'}
                                subtitulo={
                                    <>
                                        <FaIdCard style={{ marginRight: '0.3rem' }} />
                                        DNI {turno.paciente?.dni || '—'}
                                    </>
                                }
                                fecha={formatearFecha(turno.fechaHoraInicio, '—')}
                                hora={formatearHora(turno.fechaHoraInicio, '—')}
                                sede={turno.sede?.nombre || '—'}
                                detalleInicial={
                                    <TurnoDetalle icon={<FaStethoscope />}>
                                        {turno.practica?.nombre}
                                    </TurnoDetalle>
                                }
                                motivoCancelacion={!esRealizado ? motivo : ''}
                                badge={
                                    <div className={`turno-card-badge ${esRealizado ? 'badge-realizado' : 'badge-cancelado'}`}>
                                        {esRealizado ? 'Realizado' : 'Cancelado'}
                                    </div>
                                }
                            />
                        );
                    })}
                </ListaTurnos>
            )}
        </div>
    );
}
