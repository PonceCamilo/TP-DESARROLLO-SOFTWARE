import React from 'react';
import { useNavigate } from 'react-router-dom';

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
