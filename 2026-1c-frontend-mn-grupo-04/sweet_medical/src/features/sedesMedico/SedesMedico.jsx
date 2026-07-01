import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import sedesService from '../../services/sedesService';
import medicosService from '../../services/medicosService';
import { FaMapMarkerAlt, FaPlus, FaTrash } from 'react-icons/fa';
import ConfirmModal from '../../components/modal/ConfirmModal.jsx';
import ModalAltaDesdeCatalogo from '../../components/modal/ModalAltaDesdeCatalogo.jsx';
import PageHeader from '../../components/pageHeader/PageHeader.jsx';
import MapaSedeSelector from '../../components/mapaSedeSelector/MapaSedeSelector.jsx';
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
        setModalAltaAbierto(true);
    };

    const confirmarAlta = (idSedeSeleccionada) => {
        const sede = todasLasSedes.find(s => String(s.id) === idSedeSeleccionada);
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

    const sedesDisponiblesParaAlta = todasLasSedes.filter(
        s => !sedes.some(sm => sm.id === s.id)
    );

    return (
        <div className="sedes-container">
            <section className="sedes-section">
                <PageHeader
                    className="sedes-header"
                    nivel="h3"
                    titulo="Mis Sedes"
                    subtitulo="Consultá, agregá o quitá las sedes donde atendés."
                />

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
                    <MapaSedeSelector
                        sedes={sedes}
                        sedeSeleccionadaId={sedeSeleccionada}
                        onSeleccionar={setSedeSeleccionada}
                        renderAccionExtra={sedesDisponiblesParaAlta.length > 0 && (
                            <button className="btn-sede btn-sede-add" onClick={abrirModalAlta}>
                                <FaPlus />
                            </button>
                        )}
                        renderAccionDireccion={(sede) => (
                            <button
                                className="btn-baja-sede"
                                title="Dar de baja esta sede"
                                onClick={() => setSedeADarDeBaja(sede)}
                            >
                                <FaTrash /> Dar de baja
                            </button>
                        )}
                    />
                )}
            </section>

            {modalAltaAbierto && (
                <ModalAltaDesdeCatalogo
                    titulo="Agregar sede"
                    descripcion="Seleccioná la sede que querés agregar a tu lista."
                    label="Sede disponible"
                    placeholder="-- Seleccioná una sede --"
                    opciones={sedesDisponiblesParaAlta}
                    renderOpcion={(s) => `${s.nombre} — ${s.direccion}`}
                    onConfirmar={confirmarAlta}
                    onCancelar={() => setModalAltaAbierto(false)}
                    guardando={guardandoAlta}
                />
            )}

            {sedeADarDeBaja && (
                <ConfirmModal
                    titulo="Dar de baja sede"
                    danger
                    confirmLabel={guardandoBaja ? 'Dando de baja...' : 'Confirmar baja'}
                    confirmIcon={<FaTrash />}
                    onConfirmar={confirmarBaja}
                    onCancelar={() => setSedeADarDeBaja(null)}
                    deshabilitado={guardandoBaja}
                >
                    <p>
                        ¿Confirmás que querés dejar de atender en{' '}
                        <strong>{sedeADarDeBaja.nombre}</strong>?
                    </p>
                    <p className="warning-text">
                        Los turnos ya reservados en esa sede no se cancelan automáticamente.
                    </p>
                </ConfirmModal>
            )}
        </div>
    );
}