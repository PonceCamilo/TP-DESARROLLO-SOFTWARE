import React, { useState, useEffect } from 'react';
import { mockMedicos } from '../../mockdata/turnosData';
import './NuestrosMedicos.css';

export default function Medicos() {
    const [medicos, setMedicos] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        // Simulación de carga de datos
        setTimeout(() => {
            setMedicos(mockMedicos);
            setCargando(false);
        }, 500);
    }, []);

    return (
        <div className="medicos-container">
            <header className="medicos-header">
                <h2>Nuestro Equipo Médico</h2>
                <p>Conoce a los profesionales que forman parte de Sweet Medical.</p>
            </header>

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
            ) : (
                <div className="medicos-grid">
                    {medicos.map(medico => (
                        <div key={medico.id} className="medico-card">
                            <img src={medico.imagen} alt={`Foto de ${medico.nombre}`} className="medico-avatar" />
                            <h3 className="medico-nombre">{medico.nombre}</h3>
                            <p className="medico-especialidad">{medico.especialidad}</p>
                            <div className="medico-info">
                                <strong>Sede:</strong> {medico.sede}
                            </div>
                            <div className="medico-info">
                                <strong>Disponibilidad:</strong> {medico.disponibilidad.join(', ')}
                            </div>
                            <button className="btn-ver-agenda">Ver Agenda</button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}