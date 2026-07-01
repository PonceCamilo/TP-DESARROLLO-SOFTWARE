import React, { useState, useEffect } from 'react';
import { FaTimes, FaExchangeAlt } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import turnosService from '../../services/turnosService';
import Modal from '../../components/modal/Modal.jsx';
import ModalCancelarTurno from '../../components/turno/ModalCancelarTurno.jsx';
import Turno from '../../components/turno/Turno.jsx';
import TurnoSkeleton from '../../components/turno/TurnoSkeleton.jsx';
import ListaTurnos from '../../components/ListaTurnos/ListaTurnos.jsx';
import PageHeader from '../../components/pageHeader/PageHeader.jsx';
import SelectorHorarios from '../../components/selectorHorarios/SelectorHorarios.jsx';
import './MisTurnos.css';

export default function MisTurnos() {
    const { usuario } = useAuth();
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);

    const [turnoAReprogramar, setTurnoAReprogramar] = useState(null);
    const [nuevaFecha, setNuevaFecha] = useState('');
    const [horariosDisponibles, setHorariosDisponibles] = useState([]);
    const [horarioSeleccionado, setHorarioSeleccionado] = useState('');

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
        if (!usuario?._id) return;
        setCargando(true);
        let isMounted = true;

        api.get(`/turnos?paciente=${usuario._id}&limit=100`)
            .then(res => {
                if (isMounted) {
                    const turnosRaw = res.data?.data || res.data || [];
                    const mapped = turnosRaw.map((t) => ({
                        ...t,
                        id: t.idTurno || t._id,
                        medico: t.medico || { nombre: 'Médico de Cartilla' },
                        especialidad: t.especialidad?.nombre || t.especialidad || 'General',
                        estadoReal: t.estado,
                        motivoCancelacion: t.motivo || ''
                    }));
                    setTurnos(mapped);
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
    }, [usuario?._id]);

    const turnosFiltrados = turnos.filter(turno => turno.estadoReal === 'RESERVADO' || turno.estadoReal === 'CONFIRMADO');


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
        const nuevaFechaHora = `${nuevaFecha}T${horarioSeleccionado}:00`;
        
        api.patch(`/turnos/${turnoAReprogramar.id}`, { fechaHoraInicio: nuevaFechaHora })
            .then(() => {
                setTurnos(prev => prev.map(t => t.id === turnoAReprogramar.id ? { ...t, fechaHoraInicio: nuevaFechaHora, fecha: nuevaFecha, hora: horarioSeleccionado } : t));
                setTurnoAReprogramar(null);
            })
            .catch(err => {
                console.error("Error al reprogramar turno:", err);
                alert("No se pudo reprogramar el turno. Intente nuevamente.");
            });
    };


    const abrirModalCancelar = (turno) => {
        setTurnoACancelar(turno);
    };

    const confirmarCancelacion = (motivo) => {
        if (!turnoACancelar) return;

        turnosService.cancelarTurnoConMotivo(turnoACancelar.id, motivo)
            .then(() => {
                setTurnos(prev => prev.map(t => t.id === turnoACancelar.id ? { ...t, estadoReal: 'CANCELADO', motivoCancelacion: motivo } : t));
                setTurnoACancelar(null);
            })
            .catch(err => {
                console.error("Error al cancelar turno:", err);
                alert("No se pudo cancelar el turno. Intente nuevamente.");
            });
    };

    const esCancelable = (turno) => {
        const fechaTurno = turno.fechaHoraInicio 
            ? new Date(turno.fechaHoraInicio) 
            : new Date(`${turno.fecha}T${turno.hora}`);
        
        if (isNaN(fechaTurno.getTime())) return false;
        
        const ahora = new Date();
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
