import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Grilla de "accesos rápidos": tarjetas clickeables con ícono + label
 * que navegan a una ruta. Antes Home y HomeMedico repetían la misma
 * estructura (acciones-grid/accion-card y acciones-medico-grid/
 * accion-medico-card) con clases distintas pero markup idéntico.
 *
 * No define estilos propios: cada pantalla sigue pasando sus propias
 * clases para no tener que tocar los .css existentes.
 *
 * `acciones` es un array de { icon, label, path }, donde `icon` es el
 * componente de ícono (ej. de react-icons), sin instanciar.
 */
export default function AccionesRapidas({
    acciones,
    className = '',
    itemClassName = '',
    iconClassName = '',
    labelClassName = '',
    arrowClassName = '',
}) {
    const navigate = useNavigate();

    return (
        <div className={className}>
            {acciones.map(({ icon: Icono, label, path }) => (
                <div key={path} className={itemClassName} onClick={() => navigate(path)}>
                    <Icono className={iconClassName} />
                    <span className={labelClassName}>{label}</span>
                    <span className={arrowClassName}>›</span>
                </div>
            ))}
        </div>
    );
}
