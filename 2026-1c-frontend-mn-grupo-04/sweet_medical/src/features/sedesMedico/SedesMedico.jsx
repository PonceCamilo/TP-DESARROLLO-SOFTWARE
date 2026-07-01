import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import sedesService from '../../services/sedesService';
import medicosService from '../../services/medicosService';
import { FaMapMarkerAlt, FaPlus, FaTrash } from 'react-icons/fa';
import './SedesMedico.css';


function sedeDesdeDTO(dto) {
    return {
        id: dto._id ?? dto.id,
        nombre: dto.nombre,
        direccion: dto.direccion,
        iframeSrc: dto.iframeSrc ?? null,
    };
}


export default function SedesMedico() {
    const { usuario } = useAuth();

    const [sedes, setSedes] = useState([]);
    const [todasLasSedes, setTodasLasSedes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [errorGeneral, setErrorGeneral] = useState(null);
    const [sedeSeleccionada, setSedeSeleccionada] = useState(null);

    const [modalAltaAbierto, setModalAltaAbierto] = useState(false);
    const [sedeAAgregar, setSedeAAgregar] = useState('');
    const [guardandoAlta, setGuardandoAlta] = useState(false);

    const [sedeADarDeBaja, setSedeADarDeBaja] = useState(null);
    const [guardandoBaja, setGuardandoBaja] = useState(false);

    useEffect(() => {
        if (!usuario?.perfilId) return;

        setCargando(true);
        setErrorGeneral(null);

        Promise.all([
            medicosService.obtenerSedesDeMedico(usuario.perfilId),
            sedesService.obtenerSedes(),
        ])
            .then(([idsSedeMedico, catalogo]) => {
                const catalogoMapeado = catalogo.map(sedeDesdeDTO);

                const ids = idsSedeMedico.map(s =>
                    typeof s === 'string' ? s : (s._id ?? s.id)
                );

                const misSedes = catalogoMapeado.filter(s => ids.includes(String(s.id)));

                setTodasLasSedes(catalogoMapeado);
                setSedes(misSedes);
                if (misSedes.length > 0) setSedeSeleccionada(misSedes[0].id);
            })
            .catch(err => {
                console.error('Error al cargar sedes:', err);
                setErrorGeneral('No se pudieron cargar las sedes. Intentá de nuevo más tarde.');
            })
            .finally(() => setCargando(false));
    }, [usuario]);

    const abrirModalAlta = () => {
        setSedeAAgregar('');
        setModalAltaAbierto(true);
    };

    const confirmarAlta = () => {
        const sede = todasLasSedes.find(s => String(s.id) === sedeAAgregar);
        if (!sede) return;

        setGuardandoAlta(true);

        sedesService.agregarSede(usuario.perfilId, sede.id)
            .then(() => {
                setSedes(prev => [...prev, sede]);
                setSedeSeleccionada(sede.id);
                setModalAltaAbierto(false);
            })
            .catch(err => {
                console.error('Error al agregar sede:', err);
                alert('No se pudo agregar la sede. Intentá de nuevo.');
            })
            .finally(() => setGuardandoAlta(false));
    };

    const confirmarBaja = () => {
        setGuardandoBaja(true);

        sedesService.quitarSede(usuario.perfilId, sedeADarDeBaja.id)
            .then(() => {
                const nuevasSedes = sedes.filter(s => s.id !== sedeADarDeBaja.id);
                setSedes(nuevasSedes);
                if (sedeSeleccionada === sedeADarDeBaja.id && nuevasSedes.length > 0) {
                    setSedeSeleccionada(nuevasSedes[0].id);
                }
                setSedeADarDeBaja(null);
            })
            .catch(err => {
                console.error('Error al dar de baja la sede:', err);
                alert('No se pudo dar de baja la sede. Intentá de nuevo.');
            })
            .finally(() => setGuardandoBaja(false));
    };

    const sedeActual = sedes.find(s => s.id === sedeSeleccionada);
    const sedesDisponiblesParaAlta = todasLasSedes.filter(
        s => !sedes.some(sm => sm.id === s.id)
    );

    return (
        <div className="sedes-container">
            <section className="sedes-section">
                <header className="sedes-header">
                    <h3>Mis Sedes</h3>
                    <p>Consultá, agregá o quitá las sedes donde atendés.</p>
                </header>

                {errorGeneral && (
                    <div className="error-banner">{errorGeneral}</div>
                )}

                {cargando ? (
                    <div className="map-container">
                        <div className="map-selector">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="skeleton-line" style={{ width: '100%', height: '2.5rem', borderRadius: '6px', marginBottom: '0.5rem' }}></div>
                            ))}
                        </div>
                        <div className="map-info" style={{ border: 'none', padding: 0 }}>
                            <div className="skeleton-line" style={{ width: '40%', height: '1.2rem', marginBottom: '1rem' }}></div>
                        </div>
                        <div className="map-responsive-wrapper" style={{ background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div className="skeleton-box" style={{ width: '100%', height: '450px', borderRadius: '8px' }}></div>
                        </div>
                    </div>
                ) : sedes.length === 0 ? (
                    <div className="no-sedes">
                        <FaMapMarkerAlt className="no-sedes-icon" />
                        <p>No tenés sedes asignadas.</p>
                        {sedesDisponiblesParaAlta.length > 0 && (
                            <button className="btn-alta-sede" onClick={abrirModalAlta}>
                                <FaPlus /> Agregar sede
                            </button>
                        )}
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
                                            onClick={() => setSedeADarDeBaja(sedeActual)}
                                        >
                                            <FaTrash /> Dar de baja
                                        </button>
                                    </div>
                                </div>

                                <div className="map-responsive-wrapper">
                                    {sedeActual.iframeSrc ? (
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
                                    ) : (
                                        <div className="no-mapa">
                                            <FaMapMarkerAlt />
                                            <p>Mapa no disponible para esta sede.</p>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                )}
            </section>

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
                                    <option key={s.id} value={String(s.id)}>
                                        {s.nombre} — {s.direccion}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="modal-actions">
                            <button
                                className="btn-secondary"
                                onClick={() => setModalAltaAbierto(false)}
                                disabled={guardandoAlta}
                            >
                                Cancelar
                            </button>
                            <button
                                className="btn-primary"
                                onClick={confirmarAlta}
                                disabled={!sedeAAgregar || guardandoAlta}
                            >
                                <FaPlus style={{ marginRight: '0.4rem' }} />
                                {guardandoAlta ? 'Guardando...' : 'Confirmar alta'}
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
                        <p className="warning-text">
                            Los turnos ya reservados en esa sede no se cancelan automáticamente.
                        </p>
                        <div className="modal-actions">
                            <button
                                className="btn-secondary"
                                onClick={() => setSedeADarDeBaja(null)}
                                disabled={guardandoBaja}
                            >
                                Cancelar
                            </button>
                            <button
                                className="btn-danger"
                                onClick={confirmarBaja}
                                disabled={guardandoBaja}
                            >
                                <FaTrash style={{ marginRight: '0.4rem' }} />
                                {guardandoBaja ? 'Dando de baja...' : 'Confirmar baja'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}