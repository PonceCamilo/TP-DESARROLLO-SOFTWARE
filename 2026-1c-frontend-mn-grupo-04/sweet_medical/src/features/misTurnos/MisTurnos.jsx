import React, { useState, useEffect } from 'react';
import { getTurnosDisponibles } from '../../mockdata/turnosData';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUserMd, FaTimes, FaExchangeAlt } from 'react-icons/fa';
import './MisTurnos.css';

export default function MisTurnos() {
    const [pantallaActiva, setPantallaActiva] = useState('proximos');
    const [turnos, setTurnos] = useState([]);
    const [cargando, setCargando] = useState(true);
    // Reprogramar
    const [turnoAReprogramar, setTurnoAReprogramar] = useState(null);
    const [nuevaFecha, setNuevaFecha] = useState('');
    // Cancelar
    const [turnoACancelar, setTurnoACancelar] = useState(null);
    const [motivoCancelacion, setMotivoCancelacion] = useState('');
    const [errorCancelacion, setErrorCancelacion] = useState(false);
    // Sedes
    const [sedeSeleccionada, setSedeSeleccionada] = useState('centro');

    useEffect(() => {
        setCargando(true);
        let isMounted = true; // Flag para evitar updates en un componente desmontado

        getTurnosDisponibles()
            .then(todosLosTurnos => {
                if (isMounted) {
                    // Mokeamos estados para visualización de la maqueta
                    const turnosMokeados = todosLosTurnos.map((t, idx) => ({
                        ...t,
                        id: t.id || `t-${idx}`,
                        // Distribución ficticia de estados para la interfaz
                        estadoReal: idx % 3 === 0 ? 'RESERVADO' : idx % 3 === 1 ? 'REALIZADO' : 'CANCELADO',
                        motivoCancelacion: idx % 3 === 2 ? 'Superposición con otra actividad laboral.' : ''
                    }));
                    setTurnos(turnosMokeados);
                    setCargando(false);
                }
            })
            .catch(error => {
                // Opcional: Manejar el error
                console.error("Error al cargar los turnos:", error);
                if (isMounted) {
                    setCargando(false);
                    // Podrías setear un estado de error aquí para mostrar un mensaje al usuario
                }
            });

        return () => {
            isMounted = false; // Cleanup para evitar memory leaks
        };


    }, []);

    // Filtrado lógico según la pestaña seleccionada
    const turnosFiltrados = turnos.filter(turno => {
        if (pantallaActiva === 'proximos') return turno.estadoReal === 'RESERVADO';
        if (pantallaActiva === 'historial') return turno.estadoReal === 'REALIZADO';
        return turno.estadoReal === 'CANCELADO';
    });

    // Funciones para reprogramar un turno Reservado
    const abrirModalReprogramar = (turno) => {
        setTurnoAReprogramar(turno);
        setNuevaFecha('') // esto limpia el campo anterior
    };

    const confirmarReprogramacion = () => {
        if (!nuevaFecha) {
            alert("Por favor selecciona una fecha.");
            return;
        }

        // "llamada" a la API para guardar la nueva fecha
        console.log("Reprogramando turno ", turnoAReprogramar.id, " para el ", nuevaFecha)

        // simulacion de la actualizacion
        setTurnos(turnos.map(t=> t.id === turnoAReprogramar.id ? {...t, fecha: nuevaFecha} : t));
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
            // Quito el error dps de la animacion para que pueda volver a dispararse
            setTimeout(() => setErrorCancelacion(false), 1500);
            return;
        }

        // "llamada" a la API
        console.log("Cancelando turno ", turnoACancelar.id, " \nMotivo: ", motivoCancelacion);

        setTurnos(turnos.map(t => t.id === turnoACancelar.id ? {...t, estadoReal: 'CANCELADO', motivoCancelacion} : t));
        setTurnoACancelar(null);
    }

    return (
        <div className="mis-turnos-container">
            <header className="mis-turnos-header">
                <h2>Mis Turnos Recientes</h2>
                <p>Consulte el estado, reprograme o cancele sus citas médicas asignadas.</p>
            </header>

            {/* Navegación por pestañas con indicador fluido */}
            <div className="tabs-container">
                <button
                    className={`tab-button ${pantallaActiva === 'proximos' ? 'active' : ''}`}
                    onClick={() => setPantallaActiva('proximos')}
                >
                    Turnos Próximos
                </button>
                <button
                    className={`tab-button ${pantallaActiva === 'historial' ? 'active' : ''}`}
                    onClick={() => setPantallaActiva('historial')}
                >
                    Historial Médico
                </button>
                <button
                    className={`tab-button ${pantallaActiva === 'cancelados' ? 'active' : ''}`}
                    onClick={() => setPantallaActiva('cancelados')}
                >
                    Turnos Cancelados
                </button>
                <div className={`tab-indicator ${pantallaActiva}`} />
            </div>

            {/* Listado de Turnos / Skeletons */}
            <div className="turnos-list">
                {cargando ? (
                    // Efecto Esqueleto para Feedback Visual (Req. No Funcional)
                    Array(3).fill(0).map((_, idx) => (
                        <div key={idx} className="turno-card skeleton">
                            <div className="skeleton-line title"></div>
                            <div className="skeleton-line body"></div>
                            <div className="skeleton-line body short"></div>
                        </div>
                    ))
                ) : turnosFiltrados.length === 0 ? (
                    <div className="no-turnos">No se encontraron turnos en esta categoría.</div>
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

                                {turno.estadoReal === 'CANCELADO' && turno.motivoCancelacion && (
                                    <div className="motivo-cancelacion-box">
                                        <strong>Motivo:</strong> {turno.motivoCancelacion}
                                    </div>
                                )}
                            </div>

                            {/* Acciones interactivas con efectos hover y deshabilitación */}
                            {turno.estadoReal === 'RESERVADO' && (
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
                                        title="Cancelar turno"
                                        onClick={() => abrirModalCancelar(turno)}
                                    >
                                        <FaTimes /> Cancelar Cita
                                    </button>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
            {/* --- Sección de Sedes / Mapa --- */}
            <section className="sedes-section">
                <header className="sedes-header">
                    <h3>Nuestras Sedes</h3>
                    <p>Selecciona una sede para ver su ubicación en el mapa.</p>
                </header>

                {(() => {
                    const sedesData = {
                        centro: {
                            nombre: 'Sede Boedo',
                            direccion: 'Av. La Plata 1782, CABA',
                            iframeSrc:"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3282.7901592253197!2d-58.42732898701881!3d-34.634742759027446!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccbaebfe15b4f%3A0x429977a4959abb6b!2sSede%20Boedo%20-%20Club%20Atl%C3%A9tico%20San%20Lorenzo%20de%20Almagro!5e0!3m2!1ses!2sar!4v1780808475650!5m2!1ses!2sar"
                        },
                        palermo: {
                            nombre: 'Sede Bajo Flores',
                            direccion: 'Av. Perito Moreno 2145, CABA',
                            iframeSrc:"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3282.7901592253197!2d-58.42732898701881!3d-34.634742759027446!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccbbf80977ed5%3A0xb7eedcbe4a3ab64e!2sEstadio%20Pedro%20Bidegain!5e0!3m2!1ses!2sar!4v1780808373944!5m2!1ses!2sar"
                        },
                        belgrano: {
                            nombre: 'Sede Almagro',
                            direccion: 'Mexico 4050, CABA',
                            iframeSrc:"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3283.3564960173417!2d-58.425892787019215!3d-34.62043035827108!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccbec096937f1%3A0xd02294670de5329d!2sIglesia%20de%20San%20Antonio%20(casa%20salesiana%20san%20antonio)!5e0!3m2!1ses!2sar!4v1780808554255!5m2!1ses!2sar"
                        }
                    };

                    return (
                        <div className="map-container">
                            <div className="map-selector">
                                {Object.keys(sedesData).map(key => (
                                    <button
                                        key={key}
                                        className={`btn-sede ${sedeSeleccionada === key ? 'active' : ''}`}
                                        onClick={() => setSedeSeleccionada(key)}
                                    >
                                        {sedesData[key].nombre}
                                    </button>
                                ))}
                            </div>
                            <div className="map-info">
                                <p><strong>Dirección:</strong> {sedesData[sedeSeleccionada].direccion}</p>
                            </div>
                            <div className="map-responsive-wrapper">
                                <iframe
                                    key={sedeSeleccionada} /* La key fuerza el rerender del iframe al cambiar */
                                    src={sedesData[sedeSeleccionada].iframeSrc}
                                    width="600"
                                    height="450"
                                    style={{ border: 0 }}
                                    allowFullScreen=""
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    title={`Mapa de ${sedesData[sedeSeleccionada].nombre}`}
                                ></iframe>
                            </div>
                        </div>
                    );
                })()}
            </section>

            {/* Modal de Reprogramación */}
            {turnoAReprogramar && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Reprogramar Cita</h3>
                        <p>Selecciona una nueva fecha para tu turno con <strong>{turnoAReprogramar.medico?.nombre}</strong>.</p>

                        <div className="form-group">
                            <label>Nueva Fecha (Disponibilidad: Lunes a Viernes)</label>
                            {/* Un input type="date" nativo funciona bien para empezar */}
                            <input
                                type="date"
                                className="form-control"
                                value={nuevaFecha}
                                onChange={(e) => setNuevaFecha(e.target.value)}
                                min={new Date().toISOString().split('T')[0]} // No permitir fechas pasadas
                            />
                        </div>

                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setTurnoAReprogramar(null)}>Volver</button>
                            <button className="btn-primary" onClick={confirmarReprogramacion}>Confirmar Cambio</button>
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
                                    if(e.target.value.trim() !== '') setErrorCancelacion(false); // Limpia error al escribir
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