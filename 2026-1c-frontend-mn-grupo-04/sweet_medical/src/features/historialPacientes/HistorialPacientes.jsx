import React, { useState } from 'react';
import { getPacientePorDni, getTurnosPorIdPaciente, getTodosLosPacientes } from '../../mockdata/historialPacientesData';
import {
    FaUserInjured, FaSearch, FaTimes, FaIdCard,
    FaStethoscope, FaUserMd
} from 'react-icons/fa';
import { formatearFecha, formatearHora } from '../../utils/formatters';
import Turno from '../../components/turno/Turno.jsx';
import TurnoDetalle from '../../components/turno/TurnoDetalle.jsx';
import TurnoSkeleton from '../../components/turno/TurnoSkeleton.jsx';
import ListaTurnos from '../../components/ListaTurnos/ListaTurnos.jsx';
import PageHeader from '../../components/pageHeader/PageHeader.jsx';
import './HistorialPacientes.css';
import '../misTurnos/MisTurnos.css';

export default function HistorialPacientes() {
    const [busquedaDni, setBusquedaDni]     = useState('');
    const [buscando, setBuscando]           = useState(false);
    const [errorBusqueda, setErrorBusqueda] = useState('');

    const [paciente, setPaciente]   = useState(null);
    const [turnos, setTurnos]       = useState([]);
    const [buscado, setBuscado]     = useState(false);

    const [listaPacientes, setListaPacientes] = useState([]);
    const [cargandoPacientes, setCargandoPacientes] = useState(false);
    const [mostrarPacientes, setMostrarPacientes] = useState(false);

    const handleBuscar = (e) => {
        e.preventDefault();
        const dni = busquedaDni.trim();

        if (!dni) {
            setErrorBusqueda('Ingresá el DNI del paciente para buscar.');
            return;
        }
        if (!/^\d{7,8}$/.test(dni)) {
            setErrorBusqueda('El DNI debe tener entre 7 y 8 dígitos numéricos.');
            return;
        }

        setErrorBusqueda('');
        setBuscando(true);
        setPaciente(null);
        setTurnos([]);
        setBuscado(false);
        setMostrarPacientes(false);

        getPacientePorDni(dni)
            .then(pacienteEncontrado => {
                setPaciente(pacienteEncontrado);
                return getTurnosPorIdPaciente(pacienteEncontrado.idPaciente);
            })
            .then(turnosEncontrados => {
                setTurnos(turnosEncontrados);
            })
            .catch(error => {
                console.error('Búsqueda fallida:', error);
            })
            .finally(() => {
                setBuscando(false);
                setBuscado(true);
            });
    };

    const handleVerTodos = () => {
        setErrorBusqueda('');
        setBuscando(false);
        setPaciente(null);
        setTurnos([]);
        setBuscado(false);
        setCargandoPacientes(true);
        setMostrarPacientes(true);

        getTodosLosPacientes()
            .then(pacientes => {
                setListaPacientes(pacientes);
            })
            .catch(err => {
                console.error("Error al obtener pacientes:", err);
                setErrorBusqueda("No se pudo cargar la lista de pacientes.");
            })
            .finally(() => {
                setCargandoPacientes(false);
            });
    };

    const handleSeleccionarPaciente = (pacienteEncontrado) => {
        setMostrarPacientes(false);
        setBuscando(true);
        setPaciente(pacienteEncontrado);
        setTurnos([]);
        setBuscado(false);

        getTurnosPorIdPaciente(pacienteEncontrado.idPaciente)
            .then(turnosEncontrados => {
                setTurnos(turnosEncontrados);
            })
            .catch(error => {
                console.error('Error al cargar turnos del paciente:', error);
            })
            .finally(() => {
                setBuscando(false);
                setBuscado(true);
            });
    };

    const handleLimpiar = () => {
        setBusquedaDni('');
        setErrorBusqueda('');
        setPaciente(null);
        setTurnos([]);
        setBuscado(false);
        setMostrarPacientes(false);
    };


    return (
        <div className="historial-pac-container">

            <PageHeader
                className="historial-pac-header"
                titulo="Historial de Pacientes"
                subtitulo="Buscá el historial de turnos realizados de un paciente ingresando su DNI."
            />

            <div className="historial-pac-search-card">
                <form className="historial-pac-search-form" onSubmit={handleBuscar} noValidate>
                    <div className="search-input-wrapper">
                        <FaIdCard className="search-input-icon" />
                        <input
                            type="text"
                            className={`search-input ${errorBusqueda ? 'input-error' : ''}`}
                            placeholder="DNI del paciente (ej: 28456123)"
                            value={busquedaDni}
                            onChange={(e) => {
                                setBusquedaDni(e.target.value.replace(/\D/g, '').slice(0, 8));
                                if (errorBusqueda) setErrorBusqueda('');
                            }}
                            maxLength={8}
                            inputMode="numeric"
                        />
                        {busquedaDni && (
                            <button
                                type="button"
                                className="search-clear-btn"
                                onClick={handleLimpiar}
                                title="Limpiar búsqueda"
                            >
                                <FaTimes />
                            </button>
                        )}
                    </div>
                    <button type="submit" className="search-submit-btn" disabled={buscando}>
                        {buscando ? <span className="spinner" /> : <FaSearch />}
                        <span>{buscando ? 'Buscando...' : 'Buscar'}</span>
                    </button>
                    <button type="button" className="search-all-btn" onClick={handleVerTodos} disabled={buscando || cargandoPacientes}>
                        {cargandoPacientes ? <span className="spinner" /> : <FaUserInjured />}
                        <span>{cargandoPacientes ? 'Cargando...' : 'Ver Todos'}</span>
                    </button>
                </form>
                {errorBusqueda && (
                    <p className="search-error-msg">{errorBusqueda}</p>
                )}
            </div>

            {buscando && (
                <div className="turnos-list">
                    <TurnoSkeleton count={2} />
                </div>
            )}

            {buscado && !buscando && (
                <div className="historial-pac-results">

                    {!paciente && (
                        <div className="no-turnos">
                            <FaUserInjured className="no-turnos-icon" />
                            <p>No se encontró ningún paciente con el DNI <strong>{busquedaDni}</strong>.</p>
                            <p className="no-turnos-sub">Verificá que el número sea correcto.</p>
                        </div>
                    )}

                    {paciente && (
                        <div className="paciente-info-card">
                            <div className="paciente-info-avatar">
                                {paciente.nombre.charAt(0).toUpperCase()}
                            </div>
                            <div className="paciente-info-datos">
                                <h3>{paciente.nombre}</h3>
                                <div className="paciente-info-chips">
                                    <span className="chip chip-dni">
                                        <FaIdCard /> DNI {paciente.dni}
                                    </span>
                                    <span className="chip chip-obra">
                                        {paciente.obraSocial} — {paciente.plan}
                                    </span>
                                </div>
                            </div>
                            <div className="paciente-info-stat">
                                <span className="stat-number">{turnos.length}</span>
                                <span className="stat-label">
                                    {turnos.length === 1 ? 'turno registrado' : 'turnos registrados'}
                                </span>
                            </div>
                        </div>
                    )}

                    {paciente && turnos.length === 0 && (
                        <div className="no-turnos">
                            <FaUserInjured className="no-turnos-icon" />
                            <p>El paciente no tiene turnos registrados.</p>
                        </div>
                    )}

                    {turnos.length > 0 && (
                        <ListaTurnos>
                            {turnos.map(turno => {
                                const esRealizado = turno.estado === 'REALIZADO';
                                return (
                                    <Turno
                                        key={turno.idTurno}
                                        turno={turno}
                                        icon={<FaStethoscope className="icon-md" />}
                                        titulo={turno.practica}
                                        subtitulo={turno.especialidad}
                                        fecha={formatearFecha(turno.fechaHoraInicio, 'Fecha no disponible')}
                                        hora={formatearHora(turno.fechaHoraInicio, '--:--')}
                                        sede={turno.sede?.nombre || 'Sede'}
                                        detalleInicial={
                                            <TurnoDetalle icon={<FaUserMd />}>
                                                {turno.medico?.nombre || 'Médico no registrado'}
                                            </TurnoDetalle>
                                        }
                                        motivoCancelacion={turno.estado === 'CANCELADO' ? turno.motivoCancelacion : ''}
                                        badge={
                                            <div className={`turno-card-badge badge-${turno.estado.toLowerCase()}`}>
                                                {esRealizado ? 'Realizado' : 'Cancelado'}
                                            </div>
                                        }
                                    />
                                );
                            })}
                        </ListaTurnos>
                    )}
                </div>
            )}

            {cargandoPacientes && (
                <div className="turnos-list" style={{ marginTop: '2rem' }}>
                    <TurnoSkeleton count={3} />
                </div>
            )}

            {mostrarPacientes && !cargandoPacientes && (
                <div className="pacientes-list-section">
                    <h3 className="pacientes-list-title">Pacientes Registrados</h3>
                    {listaPacientes.length === 0 ? (
                        <p className="sin-resultados">No se encontraron pacientes registrados.</p>
                    ) : (
                        <div className="pacientes-grid">
                            {listaPacientes.map(p => (
                                <div key={p.idPaciente} className="paciente-card-selectable" onClick={() => handleSeleccionarPaciente(p)}>
                                    <div className="paciente-card-selectable-header">
                                        <div className="paciente-avatar-small">
                                            {p.nombre.charAt(0).toUpperCase()}
                                        </div>
                                        <h4>{p.nombre}</h4>
                                    </div>
                                    <div className="paciente-card-selectable-body">
                                        <p><strong>DNI:</strong> {p.dni}</p>
                                        <p><strong>Plan:</strong> {p.obraSocial} — {p.plan}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {!buscado && !buscando && !mostrarPacientes && !cargandoPacientes && (
                <div className="historial-pac-empty-state">
                    <FaUserInjured className="empty-state-icon" />
                    <p>Ingresá el DNI de un paciente para ver su historial de turnos realizados o hacé click en "Ver Todos" para listar los pacientes.</p>
                </div>
            )}
        </div>
    );
}
