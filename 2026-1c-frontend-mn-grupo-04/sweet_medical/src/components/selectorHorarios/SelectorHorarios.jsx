import React from 'react';


export default function SelectorHorarios({ opciones, seleccionado, onSeleccionar }) {
    return (
        <div className="horarios-grid">
            {opciones.map((op) => (
                <button
                    key={op.id}
                    className={`btn-horario ${seleccionado === op.id ? 'active' : ''}`}
                    onClick={() => onSeleccionar(op.id)}
                >
                    {op.label} hs
                </button>
            ))}
        </div>
    );
}
