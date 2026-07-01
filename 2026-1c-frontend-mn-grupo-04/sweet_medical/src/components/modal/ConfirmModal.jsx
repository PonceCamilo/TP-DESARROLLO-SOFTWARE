import React from 'react';
import Modal from './Modal.jsx';

/**
 * Diálogo de confirmación genérico: título + mensaje + dos botones.
 * Sirve para los casos "¿confirmás esta acción?" que se repiten
 * en varias pantallas (marcar turno como realizado, dar de baja una
 * sede, eliminar una disponibilidad, etc.).
 */
export default function ConfirmModal({
    titulo,
    children,
    confirmLabel = 'Confirmar',
    cancelLabel = 'Volver',
    confirmIcon = null,
    onConfirmar,
    onCancelar,
    danger = false,
    deshabilitado = false,
    className = '',
}) {
    return (
        <Modal onClose={onCancelar} className={className}>
            <h3 className={danger ? 'danger-text' : ''}>{titulo}</h3>
            {children}
            <div className="modal-actions">
                <button className="btn-secondary" onClick={onCancelar}>
                    {cancelLabel}
                </button>
                <button
                    className={danger ? 'btn-danger' : 'btn-done-confirm'}
                    onClick={onConfirmar}
                    disabled={deshabilitado}
                >
                    {confirmIcon} {confirmLabel}
                </button>
            </div>
        </Modal>
    );
}
