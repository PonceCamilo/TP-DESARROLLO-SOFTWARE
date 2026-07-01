import React from 'react';

/**
 * Grilla de botones para elegir un horario disponible.
 * Antes MisTurnos.jsx y MisTurnosMedico.jsx repetían el mismo bloque
 * (.horarios-grid con botones .btn-horario que se marcan "active")
 * dentro de sus modales de reprogramación.
 *
 * `opciones` es un array de { id, label }. En MisTurnos el id y el
 * label son el mismo string (ej. "09:00"); en MisTurnosMedico el id
 * es el idTurno disponible y el label es el horario formateado.
 */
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
