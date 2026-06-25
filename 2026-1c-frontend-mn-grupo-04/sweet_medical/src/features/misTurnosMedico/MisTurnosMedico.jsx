import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUserMd, FaTimes, FaCheckCircle, FaIdCard, FaExchangeAlt } from 'react-icons/fa';
import './MisTurnosMedico.css';

export default function MisTurnosMedico() {
    const { usuario } = useAuth();
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);

    const [turnoACompletar, setTurnoACompletar] = useState(null);

    const [turnoAReprogramar, setTurnoAReprogramar] = useState(null);
    const [nuevaFecha, setNuevaFecha] = useState('');
    const [horariosDisponibles, setHorariosDisponibles] = useState([]);
    const [horarioSeleccionado, setHorarioSeleccionado] = useState('');
    const [notificacionEnviada, setNotificacionEnviada] = useState(false);

    const [turnoACancelar, setTurnoACancelar] = useState(null);
    const [motivoCancelacion, setMotivoCancelacion] = useState('');
    const [errorCancelacion, setErrorCancelacion] = useState(false);

    const cargarTurnos = useCallback(() => {
        if (!usuario?._id) return;
        setCargando(true);
        api.get(`/turnos?medico=${usuario._id}&limit=100`)
            .then(res => {
                const turnosRaw = res.data.data || [];
                const turnosMapeados = turnosRaw.map(t => ({
                    id: t.idTurno || t._id,
                    medico: t.medico,
                    fecha: t.fechaHoraInicio ? new Date(t.fechaHoraInicio).toLocaleDateString('es-AR', {
                        day: '2-digit', month: '2-digit', year: 'numeric'
                    }) : 'Fecha pendiente',
                    hora: t.fechaHoraInicio ? new Date(t.fechaHoraInicio).toLocaleTimeString('es-AR', {
                        hour: '2-digit', minute: '2-digit'
                    }) : 'Hora pendiente',
                    sede: t.sede?.nombre || 'Sede Central',
                    estadoReal: t.estado,
                    paciente: t.paciente,
                    practica: t.practica?.nombre || t.practica || 'Consulta',
                    especialidad: t.especialidad?.nombre || t.especialidad || 'General',
                    fechaHoraInicio: t.fechaHoraInicio
                }));
                setTurnos(turnosMapeados);
                setCargando(false);
            })
            .catch(error => {
                console.error('Error al cargar los turnos del médico:', error);
                setCargando(false);
            });
    }, [usuario?._id]);

    useEffect(() => {
        cargarTurnos();
    }, [cargarTurnos]);

    const turnosFiltrados = turnos.filter(t => t.estadoReal === 'RESERVADO' || t.estadoReal === 'CONFIRMADO');

    const abrirModalCompletar = (turno) => setTurnoACompletar(turno);

    const confirmarRealizado = () => {
        api.patch(`/turnos/${turnoACompletar.id}`, { estado: 'REALIZADO' })
            .then(() => {
                cargarTurnos();
                setTurnoACompletar(null);
            })
            .catch(err => {
                console.error('Error al marcar realizado:', err);
                alert('No se pudo marcar como realizado el turno.');
            });
    };

    const handleConfirmarTurno = (id) => {
        api.patch(`/turnos/${id}`, { estado: 'CONFIRMADO' })
            .then(() => {
                cargarTurnos();
            })
            .catch(err => {
                console.error('Error al confirmar turno:', err);
                alert('No se pudo confirmar el turno.');
            });
    };

    const handleFechaChange = (e) => {
        const fecha = e.target.value;
        setNuevaFecha(fecha);
        setHorarioSeleccionado('');

        if (fecha) {
            setHorariosDisponibles(['09:00', '09:30', '11:00', '11:30', '14:00']);
        } else {
            setHorariosDisponibles([]);
        }
    };

    const abrirModalReprogramar = (turno) => {
        setTurnoAReprogramar(turno);
        setNuevaFecha('');
        setHorarioSeleccionado('');
        setHorariosDisponibles([]);
        setNotificacionEnviada(false);
    };

    const confirmarReprogramacion = () => {
        if (!nuevaFecha || !horarioSeleccionado) {
            alert('Por favor seleccioná una fecha y un horario.');
            return;
        }

        console.log('Notificando reprogramación sugerida al paciente del turno:', turnoAReprogramar.id, '| Fecha sugerida:', nuevaFecha, '| Hora sugerida:', horarioSeleccionado);
        setNotificacionEnviada(true);
    };

    const cerrarModalReprogramar = () => {
        setTurnoAReprogramar(null);
        setNotificacionEnviada(false);
    };

    const abrirModalCancelar = (turno) => {
        setTurnoACancelar(turno);
        setMotivoCancelacion('');
        setErrorCancelacion(false);
    };

    const confirmarCancelacion = () => {
        if (motivoCancelacion.trim() === '') {
            setErrorCancelacion(true);
            setTimeout(() => setErrorCancelacion(false), 1500);
            return;
        }

        api.patch(`/turnos/${turnoACancelar.id}`, { estado: 'CANCELADO', motivo: motivoCancelacion })
            .then(() => {
                cargarTurnos();
                setTurnoACancelar(null);
            })
            .catch(err => {
                console.error('Error al cancelar:', err);
                alert('No se pudo cancelar el turno.');
            });
    };

    const esCancelable = (turno) => {
        if (!turno.fechaHoraInicio) return false;
        const ahora = new Date();
        const fechaTurno = new Date(turno.fechaHoraInicio);
        return (fechaTurno.getTime() - ahora.getTime()) > 60 * 60 * 1000;
    };

    return (
        <div className="mis-turnos-container">
            <header className="mis-turnos-header">
                <h2>Mis Turnos</h2>
                <p>Consulte, gestione y registre la atención de sus pacientes.</p>
            </header>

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
                                        onClick={() => abrirModalCompletar(turno)}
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
                                    onClick={() => abrirModalCancelar(turno)}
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
                    <div className="modal-content">
                        {!notificacionEnviada ? (
                            <>
                                <h3>Reprogramar Turno</h3>
                                <p>
                                    Seleccioná el nuevo horario que querés sugerir a{' '}
                                    <strong>{turnoAReprogramar.paciente?.nombre}</strong>.
                                    Se le enviará una notificación para que confirme el cambio.
                                </p>

                                <div className="form-group">
                                    <label>1. Elegí una nueva fecha</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={nuevaFecha}
                                        onChange={handleFechaChange}
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                </div>

                                {horariosDisponibles.length > 0 && (
                                    <div className="form-group">
                                        <label>2. Elegí un horario disponible</label>
                                        <div className="horarios-grid">
                                            {horariosDisponibles.map(hora => (
                                                <button
                                                    key={hora}
                                                    className={`btn-horario ${horarioSeleccionado === hora ? 'active' : ''}`}
                                                    onClick={() => setHorarioSeleccionado(hora)}
                                                >
                                                    {hora} hs
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="modal-actions">
                                    <button className="btn-secondary" onClick={cerrarModalReprogramar}>Volver</button>
                                    <button
                                        className="btn-primary"
                                        onClick={confirmarReprogramacion}
                                        disabled={!horarioSeleccionado}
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
                                        sugerís reprogramar el turno para el <strong>{nuevaFecha}</strong> a
                                        las <strong>{horarioSeleccionado} hs</strong>.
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