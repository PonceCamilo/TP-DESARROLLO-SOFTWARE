import React, { useState, useEffect } from 'react';
import turnosService from '../../services/turnosService.js';
import { FaTimes, FaExchangeAlt } from 'react-icons/fa';
import Modal from '../../components/modal/Modal.jsx';
import ModalCancelarTurno from '../../components/turno/ModalCancelarTurno.jsx';
import Turno from '../../components/turno/Turno.jsx';
import TurnoSkeleton from '../../components/turno/TurnoSkeleton.jsx';
import ListaTurnos from '../../components/ListaTurnos/ListaTurnos.jsx';
import PageHeader from '../../components/pageHeader/PageHeader.jsx';
import SelectorHorarios from '../../components/selectorHorarios/SelectorHorarios.jsx';
import './MisTurnos.css';

export default function MisTurnos() {
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);

    const [turnoAReprogramar, setTurnoAReprogramar] = useState(null);
    const [nuevaFecha, setNuevaFecha] = useState('');
    const [horariosDisponibles, setHorariosDisponibles] = useState([]);
    const [horarioSeleccionado, setHorarioSeleccionado] = useState('');
    const [turnosDisponibles, setTurnosDisponibles] = useState([]);
    const [cargandoDisponibles, setCargandoDisponibles] = useState(false);

    const [turnoACancelar, setTurnoACancelar] = useState(null);


    const handleFechaChange = (e) => {
        const fecha = e.target.value;
        setNuevaFecha(fecha);
        setHorarioSeleccionado('');

        if (fecha) {
            const slotsDelDia = turnosDisponibles.filter(t => {
                const dateObj = new Date(t.fechaHoraInicio);
                const yyyy = dateObj.getFullYear();
                const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
                const dd = String(dateObj.getDate()).padStart(2, '0');
                const slotDateStr = `${yyyy}-${mm}-${dd}`;
                return slotDateStr === fecha;
            });

            const horariosMapped = slotsDelDia.map(t => {
                const dateObj = new Date(t.fechaHoraInicio);
                const horaStr = dateObj.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h24' });
                return {
                    id: t.idTurno || t._id,
                    label: horaStr
                };
            }).sort((a, b) => a.label.localeCompare(b.label));

            setHorariosDisponibles(horariosMapped);
        } else {
            setHorariosDisponibles([]);
        }
    };

    const cargarTurnos = () => {
        setCargando(true);
        turnosService.obtenerTurnosPaciente()
            .then(todosLosTurnos => {
                const turnosMapeados = todosLosTurnos.map(t => {
                    const dateObj = t.fechaHoraInicio ? new Date(t.fechaHoraInicio) : null;
                    const fechaStr = dateObj ? dateObj.toISOString().split('T')[0] : '';
                    const horaStr = dateObj ? dateObj.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h24' }) : '';
                    const esp = typeof t.especialidad === 'object' ? t.especialidad?.nombre : t.especialidad;
                    const sedeStr = typeof t.sede === 'object' ? t.sede?.nombre : t.sede;
                    return {
                        ...t,
                        id: t.idTurno || t._id,
                        estadoReal: t.estado,
                        fecha: fechaStr,
                        hora: horaStr,
                        especialidad: esp,
                        sede: sedeStr,
                        motivoCancelacion: t.motivoCancelacion || t.motivo || ''
                    };
                });
                setTurnos(turnosMapeados);
                setCargando(false);
            })
            .catch(error => {
                console.error("Error al cargar los turnos:", error);
                setCargando(false);
            });
    };

    useEffect(() => {
        cargarTurnos();
    }, []);

    const turnosFiltrados = turnos.filter(turno => turno.estadoReal === 'RESERVADO' || turno.estadoReal === 'CONFIRMADO');


    const abrirModalReprogramar = (turno) => {
        setTurnoAReprogramar(turno);
        setNuevaFecha('');
        setHorarioSeleccionado('');
        setHorariosDisponibles([]);
        setTurnosDisponibles([]);

        const doctorId = turno.medico?._id || turno.medico;
        if (doctorId) {
            setCargandoDisponibles(true);
            turnosService.obtenerTodosLosDisponiblesDeMedico(doctorId)
                .then(slots => {
                    setTurnosDisponibles(slots);
                })
                .catch(err => {
                    console.error("Error al cargar turnos disponibles:", err);
                    alert("No se pudieron cargar los horarios disponibles del médico.");
                })
                .finally(() => {
                    setCargandoDisponibles(false);
                });
        }
    };

    const confirmarReprogramacion = () => {
        if (!nuevaFecha || !horarioSeleccionado) {
            alert("Por favor selecciona una fecha y un horario.");
            return;
        }

        const idActual = turnoAReprogramar.id;
        const idNuevo = horarioSeleccionado;

        turnosService.reprogramarTurno(idActual, idNuevo)
            .then(() => {
                cargarTurnos();
                setTurnoAReprogramar(null);
            })
            .catch(error => {
                console.error("Error al reprogramar el turno:", error);
                alert("No se pudo reprogramar el turno. Inténtelo de nuevo.");
            });
    };


    const abrirModalCancelar = (turno) => {
        setTurnoACancelar(turno);
    };

    const confirmarCancelacion = (motivo) => {
        if (!turnoACancelar) return;
        const id = turnoACancelar.id;
        turnosService.cancelarTurnoConMotivo(id, motivo)
            .then(() => {
                cargarTurnos();
                setTurnoACancelar(null);
            })
            .catch(error => {
                console.error("Error al cancelar turno:", error);
                alert("No se pudo cancelar el turno. Inténtelo de nuevo.");
            });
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
            <PageHeader
                className="mis-turnos-header"
                titulo="Mis Turnos"
                subtitulo="Consulte, reprograme o cancele sus futuras citas médicas."
            />

            {cargando ? (
                <div className="turnos-list">
                    <TurnoSkeleton count={2} />
                </div>
            ) : turnosFiltrados.length === 0 ? (
                <div className="no-turnos">No tienes turnos próximos agendados.</div>
            ) : (
                <ListaTurnos>
                    {turnosFiltrados.map(turno => (
                        <Turno
                            key={turno.id}
                            turno={turno}
                            estado={turno.estadoReal}
                            showEspecialidad
                            fecha={turno.fecha}
                            hora={turno.hora}
                            sede={turno.sede}
                            actions={
                                <>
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
                                </>
                            }
                        />
                    ))}
                </ListaTurnos>
            )}

            {turnoAReprogramar && (
                <Modal onClose={() => setTurnoAReprogramar(null)} className="modal-reprogramar">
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


                    {cargandoDisponibles && (
                        <p className="texto-secundario" style={{ marginTop: '1rem' }}>Cargando horarios disponibles...</p>
                    )}

                    {nuevaFecha && !cargandoDisponibles && horariosDisponibles.length === 0 && (
                        <p className="texto-secundario text-danger" style={{ marginTop: '1rem' }}>No hay horarios disponibles para esta fecha.</p>
                    )}

                    {horariosDisponibles.length > 0 && (
                        <div className="form-group">
                            <label>2. Elige un horario disponible</label>
                            <SelectorHorarios
                                opciones={horariosDisponibles}
                                seleccionado={horarioSeleccionado}
                                onSeleccionar={setHorarioSeleccionado}
                            />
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
                </Modal>
            )}

            {turnoACancelar && (
                <ModalCancelarTurno
                    titulo="Cancelar Cita"
                    mensaje={<>¿Estás seguro que deseas cancelar tu turno del <strong>{turnoACancelar.fecha}</strong>?</>}
                    cancelarLabel="Mantener Cita"
                    onConfirmar={confirmarCancelacion}
                    onCancelar={() => setTurnoACancelar(null)}
                />
            )}
        </div>
    );
}
