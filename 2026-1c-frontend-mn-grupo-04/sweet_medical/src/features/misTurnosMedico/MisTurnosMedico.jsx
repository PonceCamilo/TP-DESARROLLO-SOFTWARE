import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import turnosService from '../../services/turnosService';
import DatePicker, { registerLocale } from 'react-datepicker';
import { es } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUserMd, FaTimes, FaCheckCircle, FaIdCard, FaExchangeAlt } from 'react-icons/fa';
import './MisTurnosMedico.css';

registerLocale('es', es);

export default function MisTurnosMedico() {
    const { usuario } = useAuth();

    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [errorGeneral, setErrorGeneral] = useState(null);

    const [turnoACompletar, setTurnoACompletar] = useState(null);

    const [turnoAReprogramar, setTurnoAReprogramar] = useState(null);
    const [fechaSeleccionada, setFechaSeleccionada] = useState(null);
    const [turnosDisponibles, setTurnosDisponibles] = useState([]);
    const [fechasHabilitadas, setFechasHabilitadas] = useState([]);
    const [horariosDelDia, setHorariosDelDia] = useState([]);
    const [horarioSeleccionado, setHorarioSeleccionado] = useState('');
    const [cargandoDisponibles, setCargandoDisponibles] = useState(false);
    const [notificacionEnviada, setNotificacionEnviada] = useState(false);

    const [turnoACancelar, setTurnoACancelar] = useState(null);
    const [motivoCancelacion, setMotivoCancelacion] = useState('');
    const [errorCancelacion, setErrorCancelacion] = useState(false);

    const cargarTurnos = useCallback(() => {
        if (!usuario?.perfilId) return;

        setCargando(true);
        setErrorGeneral(null);

        turnosService.obtenerTurnosDeMedico(usuario.perfilId)
            .then(data => {
                const turnosMapeados = data.map(t => ({
                    id: t.idTurno || t._id,
                    paciente: t.paciente,
                    fecha: t.fechaHoraInicio
                        ? new Date(t.fechaHoraInicio).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
                        : 'Fecha pendiente',
                    hora: t.fechaHoraInicio
                        ? new Date(t.fechaHoraInicio).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
                        : 'Hora pendiente',
                    sede: t.sede?.nombre || 'Sede Central',
                    practica: t.practica?.nombre || t.practica || 'Consulta',
                    especialidad: t.especialidad?.nombre || t.especialidad || 'General',
                    estadoReal: t.estado,
                    fechaHoraInicio: t.fechaHoraInicio,
                }));
                setTurnos(turnosMapeados);
            })
            .catch(err => {
                console.error('Error al cargar los turnos del médico:', err);
                setErrorGeneral('No se pudieron cargar los turnos. Intentá de nuevo más tarde.');
            })
            .finally(() => setCargando(false));
    }, [usuario?.perfilId]);

    useEffect(() => {
        cargarTurnos();
    }, [cargarTurnos]);

    const turnosFiltrados = turnos.filter(t => t.estadoReal === 'RESERVADO' || t.estadoReal === 'CONFIRMADO');

    const handleConfirmarTurno = (id) => {
        turnosService.confirmarTurno(id)
            .then(() => cargarTurnos())
            .catch(err => {
                console.error('Error al confirmar turno:', err);
                alert('No se pudo confirmar el turno.');
            });
    };

    const confirmarRealizado = () => {
        turnosService.marcarRealizado(turnoACompletar.id)
            .then(() => {
                cargarTurnos();
                setTurnoACompletar(null);
            })
            .catch(err => {
                console.error('Error al marcar realizado:', err);
                alert('No se pudo marcar como realizado el turno.');
            });
    };

    const confirmarCancelacion = () => {
        if (motivoCancelacion.trim() === '') {
            setErrorCancelacion(true);
            setTimeout(() => setErrorCancelacion(false), 1500);
            return;
        }

        turnosService.cancelarTurnoConMotivo(turnoACancelar.id, motivoCancelacion)
            .then(() => {
                cargarTurnos();
                setTurnoACancelar(null);
            })
            .catch(err => {
                console.error('Error al cancelar:', err);
                alert('No se pudo cancelar el turno.');
            });
    };

    const abrirModalReprogramar = (turno) => {
        setTurnoAReprogramar(turno);
        setFechaSeleccionada(null);
        setHorarioSeleccionado('');
        setHorariosDelDia([]);
        setTurnosDisponibles([]);
        setFechasHabilitadas([]);
        setNotificacionEnviada(false);

        setCargandoDisponibles(true);

        turnosService.obtenerTodosLosDisponiblesDeMedico(usuario.perfilId)
            .then(turnosResp => {
                setTurnosDisponibles(turnosResp);
                const fechasUnicas = [...new Set(
                    turnosResp.map(t => new Date(t.fechaHoraInicio).toDateString())
                )].map(f => new Date(f));
                setFechasHabilitadas(fechasUnicas);
            })
            .catch(err => {
                console.error('Error al cargar turnos disponibles:', err);
                alert('No se pudieron cargar los horarios disponibles.');
            })
            .finally(() => setCargandoDisponibles(false));
    };

    const handleFechaChange = (fecha) => {
        setFechaSeleccionada(fecha);
        setHorarioSeleccionado('');

        const horariosFiltrados = turnosDisponibles
            .filter(t => new Date(t.fechaHoraInicio).toDateString() === fecha.toDateString())
            .sort((a, b) => new Date(a.fechaHoraInicio) - new Date(b.fechaHoraInicio))  // ordenados por hora
            .map(t => ({
                idTurno: t.idTurno || t._id,
                hora: new Date(t.fechaHoraInicio).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
            }));

        setHorariosDelDia(horariosFiltrados);
    };

    const confirmarReprogramacion = () => {
        if (!fechaSeleccionada || !horarioSeleccionado) {
            alert('Por favor seleccioná una fecha y un horario.');
            return;
        }

        const destinatario = turnoAReprogramar.paciente?.usuario;
        const fecha = fechaSeleccionada.toLocaleDateString('es-AR');
        const hora = horariosDelDia.find(h => h.idTurno === horarioSeleccionado)?.hora;

        turnosService.sugerirReprogramacion(destinatario, fecha, hora)
            .then(() => setNotificacionEnviada(true))
            .catch(err => {
                console.error('Error al enviar la sugerencia:', err);
                alert('No se pudo enviar la notificación. Intentá de nuevo.');
            });
    };

    const cerrarModalReprogramar = () => {
        setTurnoAReprogramar(null);
        setNotificacionEnviada(false);
    };

    const esCancelable = (turno) => {
        if (!turno.fechaHoraInicio) return false;
        const ahora = new Date();
        const fechaTurno = new Date(turno.fechaHoraInicio);
        return (fechaTurno.getTime() - ahora.getTime()) > 60 * 60 * 1000;
    };

    const horarioSeleccionadoLabel = horariosDelDia.find(h => h.idTurno === horarioSeleccionado)?.hora;

    return (
        <div className="mis-turnos-container">
            <header className="mis-turnos-header">
                <h2>Mis Turnos</h2>
                <p>Consulte, gestione y registre la atención de sus pacientes.</p>
            </header>

            {errorGeneral && (
                <div className="error-banner">{errorGeneral}</div>
            )}

            <div className="turnos-list">
                {cargando ? (
                    Array(2).fill(0).map((_, idx) => (
                        <div key={idx} className="turno-card skeleton">
                            <div className="skeleton-line title"></div>
                            <div className="skeleton-line body"></div>
                        </div>
                    ))
                ) : turnosFiltrados.length === 0 ? (
                    <div className="no-turnos">No tenés turnos próximos agendados.</div>
                ) : (
                    turnosFiltrados.map(turno => (
                        <div key={turno.id} className={`turno-card status-${turno.estadoReal.toLowerCase()}`}>
                            <div className="turno-card-body">
                                <div className="doctor-info">
                                    <FaUserMd className="icon-md" />
                                    <div>
                                        <h3>{turno.paciente?.nombre || 'Paciente'}</h3>
                                        <span className="insignia-especialidad">
                                            <FaIdCard style={{ marginRight: '0.3rem' }} />
                                            DNI {turno.paciente?.dni || '—'}
                                        </span>
                                    </div>
                                </div>

                                <div className="detalles-turno">
                                    <p><FaCalendarAlt /> {turno.fecha || 'Fecha pendiente'}</p>
                                    <p><FaClock /> {turno.hora || 'Hora pendiente'} hs</p>
                                    <p><FaMapMarkerAlt /> {turno.sede || 'Sede Central'}</p>
                                </div>

                                <div className="detalles-turno" style={{ marginTop: '0.4rem' }}>
                                    <span className="insignia-especialidad">{turno.practica || turno.especialidad || 'Consulta'}</span>
                                </div>
                            </div>

                            <div className="turno-card-actions">
                                {turno.estadoReal === 'RESERVADO' ? (
                                    <button
                                        className="action-btn"
                                        title="Confirmar el turno reservado"
                                        style={{ backgroundColor: '#20c997', color: 'white' }}
                                        onClick={() => handleConfirmarTurno(turno.id)}
                                    >
                                        <FaCheckCircle /> Confirmar Turno
                                    </button>
                                ) : (
                                    <button
                                        className="action-btn btn-done"
                                        title="Registrar que el paciente fue atendido"
                                        onClick={() => setTurnoACompletar(turno)}
                                    >
                                        <FaCheckCircle /> Marcar Realizado
                                    </button>
                                )}
                                <button
                                    className="action-btn btn-change"
                                    title="Sugerir un nuevo horario al paciente"
                                    onClick={() => abrirModalReprogramar(turno)}
                                >
                                    <FaExchangeAlt /> Reprogramar
                                </button>
                                <button
                                    className="action-btn btn-cancel"
                                    title={esCancelable(turno) ? 'Cancelar turno' : 'Solo podés cancelar con más de 1 hora de anticipación'}
                                    onClick={() => {
                                        setTurnoACancelar(turno);
                                        setMotivoCancelacion('');
                                        setErrorCancelacion(false);
                                    }}
                                    disabled={!esCancelable(turno)}
                                >
                                    <FaTimes /> Cancelar
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {turnoACompletar && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Confirmar atención</h3>
                        <p>
                            ¿Confirmás que atendiste a{' '}
                            <strong>{turnoACompletar.paciente?.nombre}</strong>{' '}
                            (DNI {turnoACompletar.paciente?.dni}) el{' '}
                            <strong>{turnoACompletar.fecha}</strong> a las{' '}
                            <strong>{turnoACompletar.hora} hs</strong>?
                        </p>
                        <p className="warning-text">El turno quedará registrado como <strong>Realizado</strong>.</p>
                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setTurnoACompletar(null)}>
                                Volver
                            </button>
                            <button className="btn-done-confirm" onClick={confirmarRealizado}>
                                <FaCheckCircle /> Confirmar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {turnoAReprogramar && (
                <div className="modal-overlay">
                    <div className="modal-content modal-reprogramar">
                        {!notificacionEnviada ? (
                            <>
                                <h3>Reprogramar Turno</h3>
                                <p>
                                    Seleccioná el nuevo horario que querés sugerir a{' '}
                                    <strong>{turnoAReprogramar.paciente?.nombre}</strong>.
                                    Se le enviará una notificación para que confirme el cambio.
                                </p>

                                <div className="modal-reprogramar-body">
                                    {cargandoDisponibles ? (
                                        <p className="texto-secundario">Cargando fechas disponibles...</p>
                                    ) : fechasHabilitadas.length === 0 ? (
                                        <p className="texto-secundario">No tenés turnos disponibles para ofrecer.</p>
                                    ) : (
                                        <>
                                            <div className="form-group">
                                                <label>1. Elegí una fecha disponible</label>
                                                <DatePicker
                                                    selected={fechaSeleccionada}
                                                    onChange={handleFechaChange}
                                                    includeDates={fechasHabilitadas}
                                                    minDate={new Date()}
                                                    locale="es"
                                                    dateFormat="dd/MM/yyyy"
                                                    placeholderText="Seleccioná una fecha"
                                                    className="form-control"
                                                    showMonthYearDropdown
                                                />
                                            </div>

                                            {fechaSeleccionada && horariosDelDia.length > 0 && (
                                                <div className="form-group">
                                                    <label>2. Elegí un horario</label>
                                                    <div className="horarios-grid">
                                                        {horariosDelDia.map(h => (
                                                            <button
                                                                key={h.idTurno}
                                                                className={`btn-horario ${horarioSeleccionado === h.idTurno ? 'active' : ''}`}
                                                                onClick={() => setHorarioSeleccionado(h.idTurno)}
                                                            >
                                                                {h.hora} hs
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>

                                <div className="modal-actions">
                                    <button className="btn-secondary" onClick={cerrarModalReprogramar}>Volver</button>
                                    <button
                                        className="btn-primary"
                                        onClick={confirmarReprogramacion}
                                        disabled={!horarioSeleccionado || cargandoDisponibles}
                                    >
                                        Enviar notificación
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="notificacion-enviada">
                                    <FaCheckCircle className="notificacion-icon" />
                                    <h3>¡Notificación enviada!</h3>
                                    <p>
                                        Se le avisó a <strong>{turnoAReprogramar.paciente?.nombre}</strong> que
                                        sugerís reprogramar el turno para el{' '}
                                        <strong>{fechaSeleccionada?.toLocaleDateString('es-AR')}</strong> a
                                        las <strong>{horarioSeleccionadoLabel} hs</strong>.
                                    </p>
                                    <p className="warning-text">El turno actual se mantiene sin cambios hasta que el paciente confirme.</p>
                                </div>
                                <div className="modal-actions">
                                    <button className="btn-primary" onClick={cerrarModalReprogramar}>Entendido</button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {turnoACancelar && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3 className="danger-text">Cancelar Turno</h3>
                        <p>
                            ¿Estás seguro que deseas cancelar el turno de{' '}
                            <strong>{turnoACancelar.paciente?.nombre}</strong> del{' '}
                            <strong>{turnoACancelar.fecha}</strong>?
                        </p>
                        <p className="warning-text">Esta acción no se puede deshacer.</p>

                        <div className="form-group">
                            <label>Motivo de la cancelación <span className="required">*</span></label>
                            <textarea
                                className={`form-control ${errorCancelacion ? 'input-error shake-animation' : ''}`}
                                placeholder="Por favor, indicá el motivo..."
                                value={motivoCancelacion}
                                onChange={(e) => {
                                    setMotivoCancelacion(e.target.value);
                                    if (e.target.value.trim() !== '') setErrorCancelacion(false);
                                }}
                                rows="3"
                            />
                            {errorCancelacion && <span className="error-message">El motivo es obligatorio.</span>}
                        </div>

                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setTurnoACancelar(null)}>Mantener Turno</button>
                            <button className="btn-danger" onClick={confirmarCancelacion}>Sí, Cancelar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}