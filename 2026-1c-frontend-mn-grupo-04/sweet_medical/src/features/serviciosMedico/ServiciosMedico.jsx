import React, { useState } from 'react';
import { FaStethoscope, FaFlask, FaPlus, FaTrash } from 'react-icons/fa';
import {
    todasLasEspecialidades,
    todasLasPracticas,
    mockEspecialidadesMedico,
    mockPracticasMedico,
} from '../../mockdata/serviciosMedicoData.js';
import './ServiciosMedico.css';

function ModalAlta({ tipo, opciones, onConfirmar, onCancelar }) {
    const [seleccionado, setSeleccionado] = useState('');

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h3>Agregar {tipo === 'especialidad' ? 'especialidad' : 'práctica'}</h3>
                <p>
                    Seleccioná{' '}
                    {tipo === 'especialidad'
                        ? 'la especialidad que querés agregar a tu perfil.'
                        : 'la práctica que querés ofrecer.'}
                </p>
                <div className="form-group">
                    <label>{tipo === 'especialidad' ? 'Especialidad' : 'Práctica'} disponible</label>
                    <select
                        className="form-control"
                        value={seleccionado}
                        onChange={(e) => setSeleccionado(e.target.value)}
                    >
                        <option value="">-- Seleccioná una opción --</option>
                        {opciones.map((op) => (
                            <option key={op.id} value={op.id}>{op.nombre}</option>
                        ))}
                    </select>
                </div>
                <div className="modal-actions">
                    <button className="btn-secondary" onClick={onCancelar}>Cancelar</button>
                    <button
                        className="btn-primary"
                        onClick={() => onConfirmar(seleccionado)}
                        disabled={!seleccionado}
                    >
                        <FaPlus style={{ marginRight: '0.4rem' }} /> Confirmar alta
                    </button>
                </div>
            </div>
        </div>
    );
}

function ModalBaja({ item, tipo, onConfirmar, onCancelar }) {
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
                    <button className="btn-secondary" onClick={onCancelar}>Cancelar</button>
                    <button className="btn-danger" onClick={onConfirmar}>
                        <FaTrash style={{ marginRight: '0.4rem' }} /> Confirmar baja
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

const ServiciosMedico = () => {
    const [especialidades, setEspecialidades] = useState(mockEspecialidadesMedico);
    const [practicas, setPracticas] = useState(mockPracticasMedico);
    const [modalAlta, setModalAlta] = useState(null);
    const [modalBaja, setModalBaja] = useState(null);

    const opcionesEspecialidades = todasLasEspecialidades.filter(
        (e) => !especialidades.some((x) => x.id === e.id)
    );
    const opcionesPracticas = todasLasPracticas.filter(
        (p) => !practicas.some((x) => x.id === p.id)
    );

    const handleConfirmarAlta = (itemId) => {
        if (modalAlta === 'especialidad') {
            const nueva = todasLasEspecialidades.find((e) => e.id === itemId);
            console.log('Alta especialidad:', nueva);
            setEspecialidades((prev) => [...prev, nueva]);
        } else {
            const nueva = todasLasPracticas.find((p) => p.id === itemId);
            console.log('Alta práctica:', nueva);
            setPracticas((prev) => [...prev, nueva]);
        }
        setModalAlta(null);
    };

    const handleConfirmarBaja = () => {
        const { item, tipo } = modalBaja;
        if (tipo === 'especialidad') {
            console.log('Baja especialidad:', item);
            setEspecialidades((prev) => prev.filter((e) => e.id !== item.id));
        } else {
            console.log('Baja práctica:', item);
            setPracticas((prev) => prev.filter((p) => p.id !== item.id));
        }
        setModalBaja(null);
    };

    return (
        <div className="servicios-container">
            <header className="servicios-page-header">
                <h2>Mis Servicios</h2>
                <p>Gestioná las especialidades y prácticas que ofrecés.</p>
            </header>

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

            {modalAlta && (
                <ModalAlta
                    tipo={modalAlta}
                    opciones={modalAlta === 'especialidad' ? opcionesEspecialidades : opcionesPracticas}
                    onConfirmar={handleConfirmarAlta}
                    onCancelar={() => setModalAlta(null)}
                />
            )}
            {modalBaja && (
                <ModalBaja
                    item={modalBaja.item}
                    tipo={modalBaja.tipo}
                    onConfirmar={handleConfirmarBaja}
                    onCancelar={() => setModalBaja(null)}
                />
            )}
        </div>
    );
};

export default ServiciosMedico;