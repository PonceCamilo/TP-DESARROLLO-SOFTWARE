import React, { useState, useEffect } from 'react';
import { getTurnosDisponibles } from '../../mockdata/turnosData';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUserMd, FaTimes, FaExchangeAlt } from 'react-icons/fa';
import './MisTurnos.css';

export default function MisTurnos() {
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);
    // Reprogramar
    const [turnoAReprogramar, setTurnoAReprogramar] = useState(null);
    const [nuevaFecha, setNuevaFecha] = useState('');
    const [horariosDisponibles, setHorariosDisponibles] = useState([]);
    const [horarioSeleccionado, setHorarioSeleccionado] = useState('');
    // Cancelar
    const [turnoACancelar, setTurnoACancelar] = useState(null);
    const [motivoCancelacion, setMotivoCancelacion] = useState('');
    const [errorCancelacion, setErrorCancelacion] = useState(false);

    // simulacion de busqueda de horarios
    const handleFechaChange = (e) => {
        const fecha = e.target.value;
        setNuevaFecha(fecha);
        setHorarioSeleccionado(''); // Limpia el horario previo

        // Simulación de búsqueda de horarios para la fecha seleccionada
        if (fecha) {
            // En un futuro, esto sería una llamada a la API: fetch(`/api/medicos/${medicoId}/horarios?fecha=${fecha}`)
            setHorariosDisponibles(['09:00', '09:30', '11:00', '11:30', '14:00']);
        } else {
            setHorariosDisponibles([]);
        }
    };

    useEffect(() => {
        setCargando(true);
        let isMounted = true;

        getTurnosDisponibles()
            .then(todosLosTurnos => {
                if (isMounted) {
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
                console.error("Error al cargar los turnos:", error);
                if (isMounted) {
                    setCargando(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    // Filtrado ahora es más simple: solo los turnos reservados.
    const turnosFiltrados = turnos.filter(turno => turno.estadoReal === 'RESERVADO');

    // Funciones para reprogramar un turno Reservado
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
        console.log("Reprogramando turno ", turnoAReprogramar.id, " para el ", nuevaFecha, " a las ", horarioSeleccionado);
        setTurnos(turnos.map(t => t.id === turnoAReprogramar.id ? { ...t, fecha: nuevaFecha, hora: horarioSeleccionado } : t));
        setTurnoAReprogramar(null);
    };

    // Funciones para Cancelar un turno reservado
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
        console.log("Cancelando turno ", turnoACancelar.id, " \nMotivo: ", motivoCancelacion);
        setTurnos(turnos.map(t => t.id === turnoACancelar.id ? { ...t, estadoReal: 'CANCELADO', motivoCancelacion } : t));
        setTurnoACancelar(null);
    };

    // condicion de que sea hasta 1 hora antes del turno
    const esCancelable = (turno) => {
        if (!turno.fecha || !turno.hora) return false;
        const ahora = new Date();
        const fechaTurno = new Date(`${turno.fecha}T${turno.hora}`);
        const unaHoraEnMilisegundos = 60 * 60 * 1000;

        // Retorna true si la diferencia es mayor a una hora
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
                    Array(2).fill(0).map((_, idx) => (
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

            {/* Modal de Reprogramación Mejorado */}
            {turnoAReprogramar && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Reprogramar Cita</h3>
                        <p>Selecciona un nuevo slot para tu turno con <strong>{turnoAReprogramar.medico?.nombre}</strong>.</p>

                        {/* Selección de Fecha */}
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

                        {/* Selección de Horario (solo si hay fecha) */}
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
                            {/* El botón de confirmar solo se activa si se eligió fecha y hora */}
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
            {/* Modal de Cancelación */}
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
                                placeholder="Por favor, indícanos el motivo..."
                                value={motivoCancelacion}
                                onChange={(e) => {
                                    setMotivoCancelacion(e.target.value);
                                    if(e.target.value.trim() !== '') setErrorCancelacion(false);
                                }}
                                rows="3"
                            ></textarea>
                            {errorCancelacion && <span className="error-message">El motivo es obligatorio.</span>}
                        </div>

                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setTurnoACancelar(null)}>Mantener Cita</button>
                            <button className="btn-danger" onClick={confirmarCancelacion}>Sí, Cancelar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}