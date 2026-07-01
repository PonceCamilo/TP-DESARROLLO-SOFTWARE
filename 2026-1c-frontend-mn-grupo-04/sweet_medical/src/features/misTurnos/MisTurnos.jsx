import React, { useState, useEffect } from 'react';
import { getTurnosDisponibles } from '../../mockdata/turnosData';
import { FaTimes, FaExchangeAlt } from 'react-icons/fa';
import Modal from '../../components/modal/Modal.jsx';
import ModalCancelarTurno from '../../components/turno/ModalCancelarTurno.jsx';
import Turno from '../../components/turno/Turno.jsx';
import TurnoSkeleton from '../../components/turno/TurnoSkeleton.jsx';
import ListaTurnos from '../../components/ListaTurnos/ListaTurnos.jsx';
import PageHeader from '../../components/pageHeader/PageHeader.jsx';
import SelectorHorarios from '../../components/selectorHorarios/SelectorHorarios.jsx';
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
    };

    const confirmarCancelacion = (motivo) => {
        console.log("Cancelando turno ", turnoACancelar.id, " \nMotivo: ", motivo);
        setTurnos(turnos.map(t => t.id === turnoACancelar.id ? { ...t, estadoReal: 'CANCELADO', motivoCancelacion: motivo } : t));
        setTurnoACancelar(null);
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


                    {horariosDisponibles.length > 0 && (
                        <div className="form-group">
                            <label>2. Elige un horario disponible</label>
                            <SelectorHorarios
                                opciones={horariosDisponibles.map(hora => ({ id: hora, label: hora }))}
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
