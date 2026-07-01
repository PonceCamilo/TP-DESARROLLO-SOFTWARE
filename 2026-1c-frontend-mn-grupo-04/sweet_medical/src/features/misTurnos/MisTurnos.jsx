import React, { useState, useEffect } from 'react';
import turnosService from '../../services/turnosService';
import { FaClock, FaTimes, FaExchangeAlt } from 'react-icons/fa';
import Modal from '../../components/modal/Modal.jsx';
import ModalCancelarTurno from '../../components/turno/ModalCancelarTurno.jsx';
import Turno from '../../components/turno/Turno.jsx';
import TurnoSkeleton from '../../components/turno/TurnoSkeleton.jsx';
import ListaTurnos from '../../components/ListaTurnos/ListaTurnos.jsx';
import PageHeader from '../../components/pageHeader/PageHeader.jsx';
import Paginacion from '../../components/paginacion/Paginacion.jsx';
import './MisTurnos.css';

export default function MisTurnos() {
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [paginaActual, setPaginaActual] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);

    const [turnoAReprogramar, setTurnoAReprogramar] = useState(null);
    const [slotsDisponibles, setSlotsDisponibles] = useState([]);
    const [slotSeleccionado, setSlotSeleccionado] = useState(null);
    const [cargandoSlots, setCargandoSlots] = useState(false);

    const [turnoACancelar, setTurnoACancelar] = useState(null);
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
            })
            .catch(error => {
                console.error("Error al cargar los turnos:", error);
            })
            .finally(() => {
                if (isMounted) setCargando(false);
            });

        return () => { isMounted = false; };
    }, [paginaActual]);

    const turnosFiltrados = turnos.filter(turno => turno.estadoReal === 'RESERVADO' || turno.estadoReal === 'CONFIRMADO');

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
                const totalPaginasSlots = primeraRes.totalPages || 1;
                const turnosPagina1 = primeraRes.data || [];

                if (totalPaginasSlots <= 1) {
                    const filtrados = turnosPagina1.filter(t => (t.practicaId || t.practica?._id || t.practica) === idPractica);
                    setSlotsDisponibles(filtrados);
                    setCargandoSlots(false);
                    return;
                }

                const promesas = [];
                for (let i = 2; i <= totalPaginasSlots; i++) {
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
    };

    const confirmarCancelacion = (motivo) => {
        if (motivo.trim().length < 10) {   // el backend exige >= 10 caracteres
            alert("El motivo es obligatorio (mínimo 10 caracteres).");
            return;
        }
        setCancelando(true);
        turnosService.cancelarTurnoConMotivo(turnoACancelar.id, motivo)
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

            <Paginacion
                paginaActual={paginaActual}
                totalPaginas={totalPaginas}
                setPaginaActual={setPaginaActual}
            />

            {turnoAReprogramar && (
                <Modal onClose={() => setTurnoAReprogramar(null)} className="modal-reprogramar">
                    <h3>Reprogramar Cita</h3>
                    <p>Seleccioná un nuevo horario con <strong>{turnoAReprogramar.medico?.nombre}</strong></p>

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

                    <div className="modal-actions">
                        <button className="btn-secondary" onClick={() => setTurnoAReprogramar(null)}>Volver</button>
                        <button
                            className="btn-primary"
                            onClick={confirmarReprogramacion}
                            disabled={!slotSeleccionado || cargandoSlots}
                        >
                            Confirmar cambio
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
                    onCancelar={() => !cancelando && setTurnoACancelar(null)}
                />
            )}
        </div>
    );
}