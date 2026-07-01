import React, { useState } from 'react';
import { FaPlus } from 'react-icons/fa';
import Modal from './Modal.jsx';

/**
 * Modal genérico para "elegir un ítem de un catálogo y confirmar el alta".
 * Antes este mismo patrón (select + botón "Confirmar alta") estaba
 * triplicado: ModalAltaEspecialidad y ModalAltaPractica en
 * ServiciosMedico.jsx eran literalmente el mismo componente copiado y
 * pegado, y SedesMedico.jsx reimplementaba una tercera versión para
 * agregar sedes.
 *
 * `opciones` es un array de objetos con `id` (usado como value/key).
 * `renderOpcion` decide cómo se muestra cada opción en el <select>
 * (por default el nombre; SedesMedico lo usa para mostrar
 * "nombre — dirección").
 */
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
