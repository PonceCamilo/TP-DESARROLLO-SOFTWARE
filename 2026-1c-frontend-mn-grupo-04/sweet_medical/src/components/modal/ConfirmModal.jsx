import React from 'react';
import Modal from './Modal.jsx';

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
