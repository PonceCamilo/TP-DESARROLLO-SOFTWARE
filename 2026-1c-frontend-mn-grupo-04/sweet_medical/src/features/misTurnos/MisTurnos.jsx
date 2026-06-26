import React, { useState, useEffect } from 'react';
import turnosService from '../../services/turnosService';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUserMd, FaTimes, FaExchangeAlt } from 'react-icons/fa';
import './MisTurnos.css';

export default function MisTurnos() {
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);

    const [turnoAReprogramar, setTurnoAReprogramar] = useState(null);
    const [nuevaFecha, setNuevaFecha] = useState('');
    const [horariosDisponibles, setHorariosDisponibles] = useState([]);
    const [horarioSeleccionado, setHorarioSeleccionado] = useState('');

    const [turnoACancelar, setTurnoACancelar] = useState(null);
    const [motivoCancelacion, setMotivoCancelacion] = useState('');
    const [errorCancelacion, setErrorCancelacion] = useState(false);
    const [cancelando, setCancelando] = useState(false);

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

    // Mapea el DTO del backend a los campos que usa esta vista
    const mapearTurno = (t) => {
        const inicio = new Date(t.fechaHoraInicio);
        return {
            id: t.idTurno,
            medico: t.medico,                              // objeto { nombre, ... }
            especialidad: t.especialidad?.nombre || t.medico?.especialidad,
            sede: t.sede?.nombre,
            fecha: inicio.toISOString().split('T')[0],     // YYYY-MM-DD
            hora: inicio.toTimeString().slice(0, 5),       // HH:mm
            estadoReal: t.estado,
        };
    };

    useEffect(() => {
        setCargando(true);
        let isMounted = true;

        turnosService.obtenerMisTurnos()
            .then(res => {
                if (!isMounted) return;
                const lista = (res.data || []).map(mapearTurno);
                setTurnos(lista);
                setCargando(false);
            })
            .catch(error => {
                console.error("Error al cargar los turnos:", error);
                if (isMounted) setCargando(false);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const turnosFiltrados = turnos.filter(turno => turno.estadoReal === 'RESERVADO');

    const abrirModalReprogramar = (turno) => {
        setTurnoAReprogramar(turno);
        setNuevaFecha('');
        setHorarioSeleccionado('');
        setHorariosDisponibles([]);
    };

    const confirmarReprogramacion = () => {
        if (!nuevaFecha || !horarioSeleccionado) {
            alert("Por favor selecciona una fecha y un horario.");
            return;
        }
        // NOTA: el backend no expone un endpoint para mover fecha/hora de un turno.
        // Por ahora solo se actualiza localmente. Ver nota más abajo.
        console.log("Reprogramando turno ", turnoAReprogramar.id, " para el ", nuevaFecha, " a las ", horarioSeleccionado);
        setTurnos(turnos.map(t => t.id === turnoAReprogramar.id ? { ...t, fecha: nuevaFecha, hora: horarioSeleccionado } : t));
        setTurnoAReprogramar(null);
    };

    const abrirModalCancelar = (turno) => {
        setTurnoACancelar(turno);
        setMotivoCancelacion('');
        setErrorCancelacion(false);
    };

    const confirmarCancelacion = () => {
        if (motivoCancelacion.trim().length < 10) {   // el backend exige >= 10 caracteres
            setErrorCancelacion(true);
            setTimeout(() => setErrorCancelacion(false), 1500);
            return;
        }
        setCancelando(true);
        turnosService.cancelarTurno(turnoACancelar.id, motivoCancelacion)
            .then(() => {
                setTurnos(prev => prev.filter(t => t.id !== turnoACancelar.id));
                setTurnoACancelar(null);
            })
            .catch(err => {
                const msg = err.response?.data?.error || err.response?.data?.message || 'No se pudo cancelar el turno.';
                alert(`❌ ${msg}`);
            })
            .finally(() => setCancelando(false));
    };

    const esCancelable = (turno) => {
        if (!turno.fecha || !turno.hora) return false;
        const ahora = new Date();
        const fechaTurno = new Date(`${turno.fecha}T${turno.hora}`);
        const unaHoraEnMilisegundos = 60 * 60 * 1000;

        return (fechaTurno.getTime() - ahora.getTime()) > unaHoraEnMilisegundos;
    };

    return (
        <div className="mis-turnos-container">
            <header className="mis-turnos-header">
                <h2>Mis Turnos</h2>
                <p>Consulte, reprograme o cancele sus futuras citas médicas.</p>
            </header>

            <div className="turnos-list">
                {cargando ? (
                    new Array(2).fill(0).map((_, idx) => (
                        <div key={idx} className="turno-card skeleton">
                            <div className="skeleton-line title"></div>
                            <div className="skeleton-line body"></div>
                        </div>
                    ))
                ) : turnosFiltrados.length === 0 ? (
                    <div className="no-turnos">No tienes turnos próximos agendados.</div>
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
                            </div>

                            <div className="turno-card-actions">
                                <button
                                    className="action-btn btn-change"
                                    title="Cambiar fecha u hora"
                                    onClick={() => abrirModalReprogramar(turno)}
                                >
                                    <FaExchangeAlt /> Reprogramar
                                </button>
                                <button
                                    className="action-btn btn-cancel"
                                    title={esCancelable(turno) ? "Cancelar turno" : "Solo puedes cancelar con más de 1 hora de anticipación"}
                                    onClick={() => abrirModalCancelar(turno)}
                                    disabled={!esCancelable(turno)}
                                >
                                    <FaTimes /> Cancelar Cita
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {turnoAReprogramar && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Reprogramar Cita</h3>
                        <p>Selecciona un nuevo slot para tu turno con <strong>{turnoAReprogramar.medico?.nombre}</strong>.</p>

                        <div className="form-group">
                            <label>1. Elige una nueva fecha</label>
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
                                <label>2. Elige un horario disponible</label>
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
                            <button className="btn-secondary" onClick={() => setTurnoAReprogramar(null)}>Volver</button>
                            <button
                                className="btn-primary"
                                onClick={confirmarReprogramacion}
                                disabled={!horarioSeleccionado}
                            >
                                Confirmar Cambio
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {turnoACancelar && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3 className="danger-text">Cancelar Cita</h3>
                        <p>¿Estás seguro que deseas cancelar tu turno del <strong>{turnoACancelar.fecha}</strong>?</p>
                        <p className="warning-text">Esta acción no se puede deshacer.</p>

                        <div className="form-group">
                            <label>Motivo de la cancelación <span className="required">*</span></label>
                            <textarea
                                className={`form-control ${errorCancelacion ? 'input-error shake-animation' : ''}`}
                                placeholder="Por favor, indícanos el motivo (mínimo 10 caracteres)..."
                                value={motivoCancelacion}
                                onChange={(e) => {
                                    setMotivoCancelacion(e.target.value);
                                    if (e.target.value.trim().length >= 10) setErrorCancelacion(false);
                                }}
                                rows="3"
                            ></textarea>
                            {errorCancelacion && <span className="error-message">El motivo es obligatorio (mínimo 10 caracteres).</span>}
                        </div>

                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setTurnoACancelar(null)} disabled={cancelando}>Mantener Cita</button>
                            <button className="btn-danger" onClick={confirmarCancelacion} disabled={cancelando}>
                                {cancelando ? 'Cancelando...' : 'Sí, Cancelar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}