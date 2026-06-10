import React, { useState } from 'react';
import { FaMapMarkerAlt, FaPlus, FaTrash } from 'react-icons/fa';
import './SedesMedico.css';


const mockSedesMedico = [
    {
        id: 'centro',
        nombre: 'Sede Boedo',
        direccion: 'Av. La Plata 1782, CABA',
        iframeSrc: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3282.7901592253197!2d-58.42732898701881!3d-34.634742759027446!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccbaebfe15b4f%3A0x429977a4959abb6b!2sSede%20Boedo%20-%20Club%20Atl%C3%A9tico%20San%20Lorenzo%20de%20Almagro!5e0!3m2!1ses!2sar!4v1780808475650!5m2!1ses!2sar',
    },
    {
        id: 'bajoflores',
        nombre: 'Sede Bajo Flores',
        direccion: 'Av. Perito Moreno 2145, CABA',
        iframeSrc: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3282.7901592253197!2d-58.42732898701881!3d-34.634742759027446!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccbbf80977ed5%3A0xb7eedcbe4a3ab64e!2sEstadio%20Pedro%20Bidegain!5e0!3m2!1ses!2sar!4v1780808373944!5m2!1ses!2sar',
    },
];


const todasLasSedes = [
    {
        id: 'centro',
        nombre: 'Sede Boedo',
        direccion: 'Av. La Plata 1782, CABA',
        iframeSrc: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3282.7901592253197!2d-58.42732898701881!3d-34.634742759027446!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccbaebfe15b4f%3A0x429977a4959abb6b!2sSede%20Boedo%20-%20Club%20Atl%C3%A9tico%20San%20Lorenzo%20de%20Almagro!5e0!3m2!1ses!2sar!4v1780808475650!5m2!1ses!2sar',
    },
    {
        id: 'bajoflores',
        nombre: 'Sede Bajo Flores',
        direccion: 'Av. Perito Moreno 2145, CABA',
        iframeSrc: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3282.7901592253197!2d-58.42732898701881!3d-34.634742759027446!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccbbf80977ed5%3A0xb7eedcbe4a3ab64e!2sEstadio%20Pedro%20Bidegain!5e0!3m2!1ses!2sar!4v1780808373944!5m2!1ses!2sar',
    },
    {
        id: 'almagro',
        nombre: 'Sede Almagro',
        direccion: 'Mexico 4050, CABA',
        iframeSrc: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3283.3564960173417!2d-58.425892787019215!3d-34.62043035827108!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccbec096937f1%3A0xd02294670de5329d!2sIglesia%20de%20San%20Antonio%20(casa%20salesiana%20san%20antonio)!5e0!3m2!1ses!2sar!4v1780808554255!5m2!1ses!2sar',
    },
];

export default function SedesMedico() {
    const [sedes, setSedes] = useState(mockSedesMedico);
    const [sedeSeleccionada, setSedeSeleccionada] = useState(mockSedesMedico[0].id);


    const [modalAltaAbierto, setModalAltaAbierto] = useState(false);
    const [sedeAAgregar, setSedeAAgregar] = useState('');


    const [sedeADarDeBaja, setSedeADarDeBaja] = useState(null);

    const sedeActual = sedes.find(s => s.id === sedeSeleccionada);


    const sedesDisponiblesParaAlta = todasLasSedes.filter(
        s => !sedes.some(sm => sm.id === s.id)
    );


    const abrirModalAlta = () => {
        setSedeAAgregar('');
        setModalAltaAbierto(true);
    };

    const confirmarAlta = () => {
        const sede = todasLasSedes.find(s => s.id === sedeAAgregar);
        if (!sede) return;

        console.log('Dando de alta sede:', sedeAAgregar);
        setSedes(prev => [...prev, sede]);
        setSedeSeleccionada(sede.id);
        setModalAltaAbierto(false);
    };


    const abrirModalBaja = (sede) => {
        setSedeADarDeBaja(sede);
    };

    const confirmarBaja = () => {

        console.log('Dando de baja sede:', sedeADarDeBaja.id);
        const nuevasSedes = sedes.filter(s => s.id !== sedeADarDeBaja.id);
        setSedes(nuevasSedes);
        if (sedeSeleccionada === sedeADarDeBaja.id && nuevasSedes.length > 0) {
            setSedeSeleccionada(nuevasSedes[0].id);
        }
        setSedeADarDeBaja(null);
    };

    return (
        <div className="sedes-container">
            <section className="sedes-section">
                <header className="sedes-header">
                    <h3>Mis Sedes</h3>
                    <p>Consultá, agregá o quitá las sedes donde atendés.</p>
                </header>

                {sedes.length === 0 ? (
                    <div className="no-sedes">
                        <FaMapMarkerAlt className="no-sedes-icon" />
                        <p>No tenés sedes asignadas.</p>
                        <button className="btn-alta-sede" onClick={abrirModalAlta}>
                            <FaPlus /> Agregar sede
                        </button>
                    </div>
                ) : (
                    <div className="map-container">
                        <div className="map-selector">
                            {sedes.map(sede => (
                                <button
                                    key={sede.id}
                                    className={`btn-sede ${sedeSeleccionada === sede.id ? 'active' : ''}`}
                                    onClick={() => setSedeSeleccionada(sede.id)}
                                >
                                    {sede.nombre}
                                </button>
                            ))}

                            {sedesDisponiblesParaAlta.length > 0 && (
                                <button className="btn-sede btn-sede-add" onClick={abrirModalAlta}>
                                    <FaPlus />
                                </button>
                            )}
                        </div>

                        {sedeActual && (
                            <>
                                <div className="map-info">
                                    <div className="map-info-row">
                                        <p><strong>Dirección:</strong> {sedeActual.direccion}</p>
                                        <button
                                            className="btn-baja-sede"
                                            title="Dar de baja esta sede"
                                            onClick={() => abrirModalBaja(sedeActual)}
                                        >
                                            <FaTrash /> Dar de baja
                                        </button>
                                    </div>
                                </div>
                                <div className="map-responsive-wrapper">
                                    <iframe
                                        key={sedeSeleccionada}
                                        src={sedeActual.iframeSrc}
                                        width="600"
                                        height="450"
                                        style={{ border: 0 }}
                                        allowFullScreen=""
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        title={`Mapa de ${sedeActual.nombre}`}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                )}
            </section>

            {/* Modal: Alta de sede */}
            {modalAltaAbierto && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Agregar sede</h3>
                        <p>Seleccioná la sede que querés agregar a tu lista.</p>

                        <div className="form-group">
                            <label>Sede disponible</label>
                            <select
                                className="form-control"
                                value={sedeAAgregar}
                                onChange={(e) => setSedeAAgregar(e.target.value)}
                            >
                                <option value="">-- Seleccioná una sede --</option>
                                {sedesDisponiblesParaAlta.map(s => (
                                    <option key={s.id} value={s.id}>{s.nombre} — {s.direccion}</option>
                                ))}
                            </select>
                        </div>

                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setModalAltaAbierto(false)}>Cancelar</button>
                            <button
                                className="btn-primary"
                                onClick={confirmarAlta}
                                disabled={!sedeAAgregar}
                            >
                                <FaPlus style={{ marginRight: '0.4rem' }} /> Confirmar alta
                            </button>
                        </div>
                    </div>
                </div>
            )}


            {sedeADarDeBaja && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3 className="danger-text">Dar de baja sede</h3>
                        <p>
                            ¿Confirmás que querés dejar de atender en{' '}
                            <strong>{sedeADarDeBaja.nombre}</strong>?
                        </p>
                        <p className="warning-text">Los turnos ya reservados en esa sede no se cancelan automáticamente.</p>
                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setSedeADarDeBaja(null)}>Cancelar</button>
                            <button className="btn-danger" onClick={confirmarBaja}>
                                <FaTrash style={{ marginRight: '0.4rem' }} /> Confirmar baja
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}