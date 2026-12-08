import React, { useEffect } from 'react';
import './Modal.css';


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
