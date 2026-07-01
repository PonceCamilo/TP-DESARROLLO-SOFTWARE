import React, { useState } from 'react';
import Modal from '../modal/Modal.jsx';

/**
 * Modal de "cancelar turno" con motivo obligatorio.
 * Este bloque estaba copiado y pegado (casi) idéntico en
 * MisTurnos.jsx (vista paciente) y MisTurnosMedico.jsx (vista médico).
 * Ahora vive en un solo lugar y cada feature solo decide el texto
 * y qué hacer con el motivo al confirmar.
 */
export default function ModalCancelarTurno({
    titulo = 'Cancelar Turno',
    mensaje,
    cancelarLabel = 'Mantener Turno',
    onConfirmar,
    onCancelar,
}) {
    const [motivo, setMotivo] = useState('');
    const [error, setError] = useState(false);

    const handleConfirmar = () => {
        if (motivo.trim() === '') {
            setError(true);
            setTimeout(() => setError(false), 1500);
            return;
        }
        onConfirmar(motivo);
    };

    return (
        <Modal onClose={onCancelar}>
            <h3 className="danger-text">{titulo}</h3>
            <p>{mensaje}</p>
            <p className="warning-text">Esta acción no se puede deshacer.</p>

            <div className="form-group">
                <label>
                    Motivo de la cancelación <span className="required">*</span>
                </label>
                <textarea
                    className={`form-control ${error ? 'input-error shake-animation' : ''}`}
                    placeholder="Por favor, indicá el motivo..."
                    value={motivo}
                    onChange={(e) => {
                        setMotivo(e.target.value);
                        if (e.target.value.trim() !== '') setError(false);
                    }}
                    rows="3"
                />
                {error && <span className="error-message">El motivo es obligatorio.</span>}
            </div>

            <div className="modal-actions">
                <button className="btn-secondary" onClick={onCancelar}>{cancelarLabel}</button>
                <button className="btn-danger" onClick={handleConfirmar}>Sí, Cancelar</button>
            </div>
        </Modal>
    );
}
