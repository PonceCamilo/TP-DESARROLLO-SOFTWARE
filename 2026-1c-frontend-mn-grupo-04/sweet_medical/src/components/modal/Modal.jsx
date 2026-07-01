import React, { useEffect } from 'react';
import './Modal.css';

/**
 * Wrapper genérico de modal (overlay + content).
 * Antes este markup ("modal-overlay" / "modal-content") y sus estilos
 * estaban duplicados o "heredados" vía @import en cada feature que
 * necesitaba un modal (MisTurnos, MisTurnosMedico, Disponibilidades,
 * SedesMedico, ServiciosMedico...). Centralizarlo acá evita que cada
 * pantalla reescriba el mismo div y que el estilo dependa de qué CSS
 * se haya importado antes.
 */
export default function Modal({ children, className = '', onClose, closeOnOverlayClick = true }) {
    useEffect(() => {
        if (!onClose) return undefined;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const handleOverlayClick = () => {
        if (closeOnOverlayClick && onClose) onClose();
    };

    return (
        <div className="modal-overlay" onClick={handleOverlayClick}>
            <div
                className={`modal-content ${className}`.trim()}
                onClick={(e) => e.stopPropagation()}
            >
                {children}
            </div>
        </div>
    );
}
