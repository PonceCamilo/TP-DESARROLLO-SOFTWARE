import React, { useState, useEffect } from 'react';
import medicosService from '../../services/medicosService';
import {getDiaLabel} from "../../utils/utils";
import PageHeader from '../../components/pageHeader/PageHeader.jsx';
import './NuestrosMedicos.css';

function getImagen(medico) {
    if (medico.imagen) return `/${medico.imagen}`;
    return null;
}

export default function NuestrosMedicos() {
    const [medicos, setMedicos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        medicosService.obtenerMedicos()
            .then(data => setMedicos(data))
            .catch(() => setError('No se pudieron cargar los médicos. Intentá de nuevo más tarde.'))
            .finally(() => setCargando(false));
    }, []);

    return (
        <div className="medicos-container">
            <PageHeader
                className="medicos-header"
                titulo="Nuestro Equipo Médico"
                subtitulo="Conoce a los profesionales que forman parte de Sweet Medical."
            />

            {cargando ? (
                <div className="medicos-grid">
                    {/* Skeletons para la carga */}
                    {Array(6).fill(0).map((_, idx) => (
                        <div key={idx} className="medico-card-skeleton">
                            <div className="skeleton-box skeleton-avatar"></div>
                            <div className="skeleton-line" style={{ width: '70%', height: '1.2rem', margin: '1rem auto 0.5rem' }}></div>
                            <div className="skeleton-line" style={{ width: '50%', height: '0.9rem', margin: '0 auto' }}></div>
                        </div>
                    ))}
                </div>
            ) : error ? (
                <p className="medicos-error">{error}</p>
            ) : (
                <div className="medicos-grid">
                    {medicos.map(medico => {
                        const imagen = getImagen(medico);
                        return (
                            <div key={medico.id} className="medico-card">
                                {imagen ? (
                                    <img
                                        src={imagen}
                                        alt={`Foto de ${medico.nombre}`}
                                        className="medico-avatar"
                                    />
                                ) : (
                                    <div className="medico-avatar-placeholder">
                                        {medico.nombre?.charAt(0).toUpperCase() ?? '?'}
                                    </div>
                                )}
                                <h3 className="medico-nombre">{medico.nombre}</h3>
                                <p className="medico-especialidad">
                                    {medico.especialidades?.length > 0
                                        ? medico.especialidades.map(e => e.nombre).join(', ')
                                        : 'Sin especialidad'}
                                </p>
                                {medico.sedes?.length > 0 && (
                                    <div className="medico-info">
                                        <strong>Sede:</strong> {medico.sedes.map(s => s.nombre).join(', ')}
                                    </div>
                                )}
                                {medico.disponibilidades?.length > 0 && (
                                    <div className="medico-info">
                                        <strong>Disponibilidad:</strong>{' '}
                                        {medico.disponibilidades.map(d => getDiaLabel(d.diaSemana)).join(', ')}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}