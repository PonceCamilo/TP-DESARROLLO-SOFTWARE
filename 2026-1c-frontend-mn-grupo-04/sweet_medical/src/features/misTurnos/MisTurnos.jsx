import React, { useState, useEffect } from 'react';
import turnosService from '../../services/turnosService';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUserMd, FaTimes, FaExchangeAlt } from 'react-icons/fa';
import './MisTurnos.css';
import Paginacion from "../../components/paginacion/Paginacion";
import disponibilidadesService from '../../services/disponibilidadesService';

export default function MisTurnos() {
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);

    const [turnoAReprogramar, setTurnoAReprogramar] = useState(null);
    const [slotsDisponibles, setSlotsDisponibles] = useState([]);
    const [slotSeleccionado, setSlotSeleccionado] = useState(null);
    const [cargandoSlots, setCargandoSlots] = useState(false);
    const [paginaActual, setPaginaActual] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);
    const [totalTurnos, setTotalTurnos] = useState(0);

    const [turnoACancelar, setTurnoACancelar] = useState(null);
    const [motivoCancelacion, setMotivoCancelacion] = useState('');
    const [errorCancelacion, setErrorCancelacion] = useState(false);
    const [cancelando, setCancelando] = useState(false);

    // Mapea el DTO del backend a los campos que usa esta vista
    const mapearTurno = (t) => {
        const inicio = new Date(t.fechaHoraInicio);
        return {
            id: t.idTurno,
            medico: t.medico,
            especialidad: t.especialidad?.nombre || t.medico?.especialidad,
            sede: t.sede?.nombre,
            fecha: inicio.toISOString().split('T')[0],
            hora: inicio.toTimeString().slice(0, 5),
            estadoReal: t.estado,
            disponibilidad: t.disponibilidad,
            practica: t.practica,
        };
    };

    useEffect(() => {
        setCargando(true);
        let isMounted = true;

        turnosService.obtenerMisTurnos(paginaActual)
            .then(res => {
                if (!isMounted) return;
                const lista = (res.data || []).map(mapearTurno);
                setTurnos(lista);
                setTotalPaginas(res.totalPages || 1);
                setTotalTurnos(res.total || 0);
            })
            .catch(error => {
                console.error("Error al cargar los turnos:", error);
            })
            .finally(() => {
                if (isMounted) setCargando(false);
            });

        return () => { isMounted = false; };
    }, [paginaActual]);

    const turnosFiltrados = turnos.filter(turno => turno.estadoReal === 'RESERVADO');

    const abrirModalReprogramar = (turno) => {
        setTurnoAReprogramar(turno);
        setSlotSeleccionado(null);
        setSlotsDisponibles([]);
        setCargandoSlots(true);

        const idMedico = typeof turno.medico === 'object' ? (turno.medico._id || turno.medico.id) : turno.medico;
        const idPractica = typeof turno.practica === 'object' ? (turno.practica._id || turno.practica.id) : turno.practica;

        const filtrosReprogramacion = {
            medico: idMedico || '',
            practicaId: idPractica || '',
            sede: '',
            rangoFechaDesde: '',
            rangoFechaHasta: ''
        };

        turnosService.obtenerTurnosDisponibles(filtrosReprogramacion, 1)
            .then((primeraRes) => {
                const totalPaginas = primeraRes.totalPages || 1;
                const turnosPagina1 = primeraRes.data || [];

                if (totalPaginas <= 1) {
                    const filtrados = turnosPagina1.filter(t => (t.practicaId || t.practica?._id || t.practica) === idPractica);
                    setSlotsDisponibles(filtrados);
                    setCargandoSlots(false);
                    return;
                }

                const promesas = [];
                for (let i = 2; i <= totalPaginas; i++) {
                    promesas.push(turnosService.obtenerTurnosDisponibles(filtrosReprogramacion, i));
                }

                Promise.all(promesas)
                    .then((resultados) => {

                        const otrosTurnos = resultados.flatMap(res => res.data || []);
                        const todosLosTurnos = [...turnosPagina1, ...otrosTurnos];

                        const filtradosFinales = todosLosTurnos.filter(t =>
                            (t.practicaId || t.practica?._id || t.practica) === idPractica
                        );

                        setSlotsDisponibles(filtradosFinales);
                    })
                    .catch((err) => {
                        console.error("Error cargando páginas adicionales:", err);
                    })
                    .finally(() => {
                        setCargandoSlots(false);
                    });
            })
            .catch((err) => {
                console.error("Error al iniciar la búsqueda:", err);
                setSlotsDisponibles([]);
                setCargandoSlots(false);
            });
    };

    const confirmarReprogramacion = () => {
        if (!slotSeleccionado) {
            alert("Por favor seleccioná un horario.");
            return;
        }

        const turnoSeleccionado = slotSeleccionado.idTurno;

        turnosService.reprogramarTurno(turnoAReprogramar.id, turnoSeleccionado)
            .then(res => {
                const nuevaLista = [
                    ...turnos.filter(t => t.id !== turnoAReprogramar.id),
                    mapearTurno(res)
                ].sort((a, b) => new Date(a.fecha + 'T' + a.hora) - new Date(b.fecha + 'T' + b.hora));

                setTurnos(nuevaLista);
                setTurnoAReprogramar(null);
            })
            .catch(err => {
                alert(err.response?.data?.mensaje || "Error al reprogramar.");
            });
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
        turnosService.cancelarTurnoConMotivo(turnoACancelar.id, motivoCancelacion)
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

                <Paginacion
                    paginaActual={paginaActual}
                    totalPaginas={totalPaginas}
                    setPaginaActual={setPaginaActual}
                />

            </div>

            {turnoAReprogramar && (
                <div className="modal-overlay">
                    <div className="modal-reprogramar">
                        <div className="modal-reprogramar-header">
                            <div>
                                <h3>Reprogramar cita</h3>
                                <p>Seleccioná un nuevo horario con <strong>{turnoAReprogramar.medico?.nombre}</strong></p>
                            </div>
                            <button className="modal-close-btn" onClick={() => setTurnoAReprogramar(null)}>
                                <FaTimes />
                            </button>
                        </div>

                        <div className="modal-reprogramar-body">
                            {cargandoSlots ? (
                                <p className="slots-msg">Cargando horarios disponibles...</p>
                            ) : slotsDisponibles.length === 0 ? (
                                <p className="slots-msg">No hay horarios disponibles para este médico.</p>
                            ) : (() => {
                                const porFecha = [...slotsDisponibles]
                                    .sort((a, b) => new Date(a.fechaHoraInicio) - new Date(b.fechaHoraInicio))
                                    .reduce((acc, slot) => {
                                        const fecha = new Date(slot.fechaHoraInicio).toLocaleDateString('es-AR', {
                                            weekday: 'long', day: '2-digit', month: 'long'
                                        });
                                        if (!acc[fecha]) acc[fecha] = [];
                                        acc[fecha].push(slot);
                                        return acc;
                                        }, {});

                                return Object.entries(porFecha).map(([fecha, slots]) => (
                                    <div key={fecha} className="slots-grupo">
                                        <h4 className="slots-fecha">{fecha}</h4>
                                        <div className="slots-chips">
                                            {slots.map(slot => {
                                                const hora = new Date(slot.fechaHoraInicio).toTimeString().slice(0, 5);
                                                const isSelected = slotSeleccionado?.idTurno === slot.idTurno;
                                                return (
                                                    <button
                                                        key={slot.idTurno}
                                                        className={`slot-chip ${isSelected ? 'selected' : ''}`}
                                                        onClick={() => setSlotSeleccionado(slot)}
                                                    >
                                                        <FaClock /> {hora} hs
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ));
                            })()}
                        </div>

                        <div className="modal-reprogramar-footer">
                            <button className="btn-secondary" onClick={() => setTurnoAReprogramar(null)}>Volver</button>
                            <button
                                className="btn-primary"
                                onClick={confirmarReprogramacion}
                                disabled={!slotSeleccionado || cargandoSlots}
                            >
                                Confirmar cambio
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