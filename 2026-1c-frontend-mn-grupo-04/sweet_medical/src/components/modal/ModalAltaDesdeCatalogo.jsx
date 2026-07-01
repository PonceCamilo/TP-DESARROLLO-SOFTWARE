import React, { useState } from 'react';
import { FaPlus } from 'react-icons/fa';
import Modal from './Modal.jsx';


export default function ModalAltaDesdeCatalogo({
    titulo,
    descripcion,
    label,
    placeholder = '-- Seleccioná una opción --',
    opciones,
    renderOpcion = (item) => item.nombre,
    confirmLabel = 'Confirmar alta',
    onConfirmar,
    onCancelar,
    guardando = false,
}) {
    const [idSeleccionado, setIdSeleccionado] = useState('');

    return (
        <Modal onClose={onCancelar}>
            <h3>{titulo}</h3>
            {descripcion && <p>{descripcion}</p>}
            <div className="form-group">
                <label>{label}</label>
                <select
                    className="form-control"
                    value={idSeleccionado}
                    onChange={(e) => setIdSeleccionado(e.target.value)}
                >
                    <option value="">{placeholder}</option>
                    {opciones.map((op) => (
                        <option key={op.id} value={String(op.id)}>{renderOpcion(op)}</option>
                    ))}
                </select>
            </div>
            <div className="modal-actions">
                <button className="btn-secondary" onClick={onCancelar} disabled={guardando}>
                    Cancelar
                </button>
                <button
                    className="btn-primary"
                    onClick={() => onConfirmar(idSeleccionado)}
                    disabled={!idSeleccionado || guardando}
                >
                    <FaPlus style={{ marginRight: '0.4rem' }} />
                    {guardando ? 'Guardando...' : confirmLabel}
                </button>
            </div>
        </Modal>
    );
}
