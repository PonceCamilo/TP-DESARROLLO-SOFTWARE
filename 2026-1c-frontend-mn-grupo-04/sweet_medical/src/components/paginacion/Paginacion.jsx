import React from 'react';
import './Paginacion.css'

const Paginacion = ({ paginaActual, totalPaginas, setPaginaActual }) => {
    if (totalPaginas <= 1) return null; // No renderiza si solo hay 1 página

    return (
        <nav aria-label="Navegación de resultados de turnos" className="paginacion">
            <button
                className="paginacion-btn"
                disabled={paginaActual === 1}
                onClick={() => setPaginaActual(1)}
                aria-label="Ir a la primera página"
            >
                «
            </button>
            <button
                className="paginacion-btn"
                disabled={paginaActual === 1}
                onClick={() => setPaginaActual(p => p - 1)}
                aria-label="Ir a la página anterior"
            >
                ‹
            </button>

            <span className="paginacion-info" aria-live="polite">
        Página <strong>{paginaActual}</strong> de <strong>{totalPaginas}</strong>
      </span>

            <button
                className="paginacion-btn"
                disabled={paginaActual === totalPaginas}
                onClick={() => setPaginaActual(p => p + 1)}
                aria-label="Ir a la página siguiente"
            >
                ›
            </button>
            <button
                className="paginacion-btn"
                disabled={paginaActual === totalPaginas}
                onClick={() => setPaginaActual(totalPaginas)}
                aria-label="Ir a la última página"
            >
                »
            </button>
        </nav>
    );
};

export default Paginacion;