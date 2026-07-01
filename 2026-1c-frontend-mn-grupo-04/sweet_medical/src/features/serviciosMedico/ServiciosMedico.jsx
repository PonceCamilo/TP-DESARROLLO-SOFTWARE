import React, { useState, useEffect } from 'react';
import { FaStethoscope, FaFlask, FaPlus, FaTrash } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext.jsx';
import medicosService from '../../services/medicosService.js';
import practicasService from '../../services/practicasService.js';
import serviciosService from '../../services/serviciosService.js';
import especialidadesService from '../../services/especialidadesService.js';
import './ServiciosMedico.css';

function ModalAltaEspecialidad({ opciones, onConfirmar, onCancelar, guardando }) {
    const [idSeleccionado, setIdSeleccionado] = useState('');

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h3>Agregar especialidad</h3>
                <p>Seleccioná la especialidad que querés agregar a tu perfil.</p>
                <div className="form-group">
                    <label>Especialidad</label>
                    <select
                        className="form-control"
                        value={idSeleccionado}
                        onChange={(e) => setIdSeleccionado(e.target.value)}
                    >
                        <option value="">-- Seleccioná una opción --</option>
                        {opciones.map((op) => (
                            <option key={op.id} value={op.id}>{op.nombre}</option>
                        ))}
                    </select>
                </div>
                <div className="modal-actions">
                    <button className="btn-secondary" onClick={onCancelar} disabled={guardando}>Cancelar</button>
                    <button
                        className="btn-primary"
                        onClick={() => onConfirmar(idSeleccionado)}
                        disabled={!idSeleccionado || guardando}
                    >
                        <FaPlus style={{ marginRight: '0.4rem' }} /> {guardando ? 'Guardando...' : 'Confirmar alta'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function ModalAltaPractica({ opciones, onConfirmar, onCancelar, guardando }) {
    const [idSeleccionado, setIdSeleccionado] = useState('');

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h3>Agregar práctica</h3>
                <p>Seleccioná la práctica que querés ofrecer.</p>
                <div className="form-group">
                    <label>Práctica disponible</label>
                    <select
                        className="form-control"
                        value={idSeleccionado}
                        onChange={(e) => setIdSeleccionado(e.target.value)}
                    >
                        <option value="">-- Seleccioná una opción --</option>
                        {opciones.map((op) => (
                            <option key={op.id} value={op.id}>{op.nombre}</option>
                        ))}
                    </select>
                </div>
                <div className="modal-actions">
                    <button className="btn-secondary" onClick={onCancelar} disabled={guardando}>Cancelar</button>
                    <button
                        className="btn-primary"
                        onClick={() => onConfirmar(idSeleccionado)}
                        disabled={!idSeleccionado || guardando}
                    >
                        <FaPlus style={{ marginRight: '0.4rem' }} /> {guardando ? 'Guardando...' : 'Confirmar alta'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function ModalBaja({ item, tipo, onConfirmar, onCancelar, guardando }) {
    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h3 className="danger-text">
                    Dar de baja {tipo === 'especialidad' ? 'especialidad' : 'práctica'}
                </h3>
                <p>¿Confirmás que querés dejar de ofrecer <strong>{item.nombre}</strong>?</p>
                <p className="warning-text">
                    Los turnos ya reservados para esta{' '}
                    {tipo === 'especialidad' ? 'especialidad' : 'práctica'} no se cancelan automáticamente.
                </p>
                <div className="modal-actions">
                    <button className="btn-secondary" onClick={onCancelar} disabled={guardando}>Cancelar</button>
                    <button className="btn-danger" onClick={onConfirmar} disabled={guardando}>
                        <FaTrash style={{ marginRight: '0.4rem' }} /> {guardando ? 'Eliminando...' : 'Confirmar baja'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function ListaServicios({ items, onBaja, icono: Icono, emptyMsg }) {
    if (items.length === 0) {
        return (
            <div className="servicios-empty">
                <Icono className="servicios-empty-icon" />
                <p>{emptyMsg}</p>
            </div>
        );
    }
    return (
        <ul className="servicios-list">
            {items.map((item) => (
                <li key={item.id} className="servicio-item">
                    <Icono className="servicio-item-icon" />
                    <span className="servicio-item-nombre">{item.nombre}</span>
                    <button
                        className="btn-baja-servicio"
                        title={`Dar de baja ${item.nombre}`}
                        onClick={() => onBaja(item)}
                    >
                        <FaTrash />
                        <span>Dar de baja</span>
                    </button>
                </li>
            ))}
        </ul>
    );
}

const normalizar = (item) => ({ ...item, id: item.id || item._id });

const ServiciosMedico = () => {
    const { usuario } = useAuth();
    const medicoId = usuario?.perfilId;

    const [especialidades, setEspecialidades] = useState([]);
    const [practicas, setPracticas] = useState([]);
    const [catalogoEspecialidades, setCatalogoEspecialidades] = useState([]);
    const [catalogoPracticas, setCatalogoPracticas] = useState([]);

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const [modalAlta, setModalAlta] = useState(null); // 'especialidad' | 'practica' | null
    const [modalBaja, setModalBaja] = useState(null); // { item, tipo } | null
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        if (!medicoId) return;

        setCargando(true);
        setError(null);

        Promise.all([
            medicosService.obtenerMedicoPorId(medicoId),
            practicasService.obtenerPracticas(),
            especialidadesService.obtenerEspecialidades(),
        ])
            .then(([medico, practicasCatalogo, especialidadesCatalogo]) => {
                setEspecialidades((medico.especialidades || []).map(normalizar));
                setPracticas((medico.practicas || []).map(normalizar));
                setCatalogoPracticas(practicasCatalogo.map(normalizar));
                setCatalogoEspecialidades(especialidadesCatalogo.map(normalizar));
            })
            .catch(err => {
                console.error('Error cargando servicios del médico:', err);
                setError(err.response?.data?.error || 'No se pudieron cargar tus servicios.');
            })
            .finally(() => setCargando(false));
    }, [medicoId]);

    const opcionesEspecialidades = catalogoEspecialidades.filter(
        (cat) => !especialidades.some((actual) => actual.id === cat.id)
    );
    const opcionesPracticas = catalogoPracticas.filter(
        (p) => !practicas.some((actual) => actual.id === p.id)
    );

    const handleConfirmarAltaEspecialidad = (idEspecialidad) => {
        setGuardando(true);
        serviciosService.agregarEspecialidad(medicoId, idEspecialidad)
            .then((nueva) => {
                setEspecialidades((prev) => [...prev, normalizar(nueva)]);
                setModalAlta(null);
            })
            .catch(err => {
                setError(err.response?.data?.error || 'No se pudo agregar la especialidad.');
            })
            .finally(() => setGuardando(false));
    };

    const handleConfirmarAltaPractica = (idPractica) => {
        setGuardando(true);
        serviciosService.agregarPractica(medicoId, idPractica)
            .then((nueva) => {
                setPracticas((prev) => [...prev, normalizar(nueva)]);
                setModalAlta(null);
            })
            .catch(err => {
                setError(err.response?.data?.error || 'No se pudo agregar la práctica.');
            })
            .finally(() => setGuardando(false));
    };

    const handleConfirmarBaja = () => {
        const { item, tipo } = modalBaja;
        setGuardando(true);

        const pedido = tipo === 'especialidad'
            ? serviciosService.eliminarEspecialidad(medicoId, item.id)
            : serviciosService.eliminarPractica(medicoId, item.id);

        pedido
            .then(() => {
                if (tipo === 'especialidad') {
                    setEspecialidades((prev) => prev.filter((e) => e.id !== item.id));
                } else {
                    setPracticas((prev) => prev.filter((p) => p.id !== item.id));
                }
                setModalBaja(null);
            })
            .catch(err => {
                setError(err.response?.data?.error || `No se pudo dar de baja ${item.nombre}.`);
            })
            .finally(() => setGuardando(false));
    };

    if (cargando) {
        return (
            <div className="servicios-container">
                <PageHeader
                    className="servicios-page-header"
                    titulo="Mis Servicios"
                    subtitulo="Gestioná las especialidades y prácticas que ofrecés."
                />
                <section className="servicios-section">
                    <div className="servicios-section-header">
                        <div className="servicios-section-titulo" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <div className="skeleton-box" style={{ width: '20px', height: '20px', borderRadius: '50%' }}></div>
                            <div className="skeleton-line" style={{ width: '120px', height: '1.2rem' }}></div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', padding: '1rem 0' }}>
                        {[1, 2].map((i) => (
                            <div key={i} className="skeleton-line" style={{ width: '100%', height: '3rem', borderRadius: '8px' }}></div>
                        ))}
                    </div>
                </section>
                <section className="servicios-section">
                    <div className="servicios-section-header">
                        <div className="servicios-section-titulo" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <div className="skeleton-box" style={{ width: '20px', height: '20px', borderRadius: '50%' }}></div>
                            <div className="skeleton-line" style={{ width: '100px', height: '1.2rem' }}></div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', padding: '1rem 0' }}>
                        {[1, 2].map((i) => (
                            <div key={i} className="skeleton-line" style={{ width: '100%', height: '3rem', borderRadius: '8px' }}></div>
                        ))}
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="servicios-container">
            <header className="servicios-page-header">
                <h2>Mis Servicios</h2>
                <p>Gestioná las especialidades y prácticas que ofrecés.</p>
            </header>

            {error && (
                <div className="servicios-error" role="alert">
                    <span>⚠️</span>
                    <p>{error}</p>
                </div>
            )}

            <section className="servicios-section">
                <div className="servicios-section-header">
                    <div className="servicios-section-titulo">
                        <FaStethoscope className="servicios-section-icon" />
                        <h3>Especialidades</h3>
                        <span className="servicios-badge">{especialidades.length}</span>
                    </div>
                    {opcionesEspecialidades.length > 0 && (
                        <button className="btn-agregar-servicio" onClick={() => setModalAlta('especialidad')}>
                            <FaPlus /> Agregar
                        </button>
                    )}
                </div>
                <ListaServicios
                    items={especialidades}
                    onBaja={(item) => setModalBaja({ item, tipo: 'especialidad' })}
                    icono={FaStethoscope}
                    emptyMsg="No tenés especialidades registradas."
                />
            </section>

            <section className="servicios-section">
                <div className="servicios-section-header">
                    <div className="servicios-section-titulo">
                        <FaFlask className="servicios-section-icon" />
                        <h3>Prácticas</h3>
                        <span className="servicios-badge">{practicas.length}</span>
                    </div>
                    {opcionesPracticas.length > 0 && (
                        <button className="btn-agregar-servicio" onClick={() => setModalAlta('practica')}>
                            <FaPlus /> Agregar
                        </button>
                    )}
                </div>
                <ListaServicios
                    items={practicas}
                    onBaja={(item) => setModalBaja({ item, tipo: 'practica' })}
                    icono={FaFlask}
                    emptyMsg="No tenés prácticas registradas."
                />
            </section>

            {modalAlta === 'especialidad' && (
                <ModalAltaEspecialidad
                    opciones={opcionesEspecialidades}
                    onConfirmar={handleConfirmarAltaEspecialidad}
                    onCancelar={() => setModalAlta(null)}
                    guardando={guardando}
                />
            )}
            {modalAlta === 'practica' && (
                <ModalAltaPractica
                    opciones={opcionesPracticas}
                    onConfirmar={handleConfirmarAltaPractica}
                    onCancelar={() => setModalAlta(null)}
                    guardando={guardando}
                />
            )}
            {modalBaja && (
                <ModalBaja
                    item={modalBaja.item}
                    tipo={modalBaja.tipo}
                    onConfirmar={handleConfirmarBaja}
                    onCancelar={() => setModalBaja(null)}
                    guardando={guardando}
                />
            )}
        </div>
    );
};

export default ServiciosMedico;