import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FaIdCard, FaSearch, FaInfoCircle, FaFilter } from 'react-icons/fa';
import './MiPlan.css';

const MiPlan = () => {
    const { usuario } = useAuth();
    const [busqueda, setBusqueda] = useState('');
    const [filtroCobertura, setFiltroCobertura] = useState('todos');

    // Datos simulados del plan basados en el usuario logueado
    const planInfo = {
        obraSocial: usuario?.obraSocial || "Sweet Medical Cobertura",
        planNombre: usuario?.plan || "Plan Básico PMO",
        nroAfiliado: "8472-9482710-02",
        vigencia: "01/2028",
        tipoPaciente: usuario?.nombre ? `${usuario.nombre} ${usuario.apellido || ''}` : "Paciente Activo"
    };

    // Base de datos de prácticas simulada (luego se reemplaza por un estado conectado al backend)
    const practicasMuestras = [
        { nombre: 'Consulta Médica General', cobertura: 'Total (100%)', tipo: 'completo', notas: 'Sin orden previa.' },
        { nombre: 'Radiografía de Tórax', cobertura: 'Total (100%)', tipo: 'completo', notas: 'Requiere orden médica digital.' },
        { nombre: 'Análisis de Sangre de Rutina', cobertura: 'Parcial (50%)', tipo: 'parcial', notas: 'Coseguro a cargo del paciente en centro autorizado.' },
        { nombre: 'Kinesiología (Sesión)', cobertura: 'Parcial (50%)', tipo: 'parcial', notas: 'Límite de 10 sesiones anuales por prescripción.' },
        { nombre: 'Cirugía Estética Láser', cobertura: 'No Cubierto (0%)', tipo: 'no-cubierto', notas: 'Práctica fuera del Plan Médico Obligatorio.' },
        { nombre: 'Resonancia Magnética (RMN)', cobertura: 'Parcial (50%)', tipo: 'parcial', notas: 'Sujeto a auditoría médica previa (Demora 48hs).' }
    ];

    // Filtrado interactivo en tiempo real (evita tener que apretar un botón "submit")
    const practicasFiltradas = practicasMuestras.filter(p => {
        const coincideTexto = p.nombre.toLowerCase().includes(busqueda.toLowerCase());
        const coincideFiltro = filtroCobertura === 'todos' || p.tipo === filtroCobertura;
        return coincideTexto && coincideFiltro;
    });

    return (
        <div className="miplan-container">
            <div className="miplan-header">
                <h2>Mi Plan y Cobertura</h2>
                <p className="miplan-subtitle">Consultá el estado de tu afiliación y las especificaciones de tu cobertura médica.</p>
            </div>

            <div className="miplan-grid">
                {/* COLUMNA IZQUIERDA: Tarjeta Credencial */}
                <div className="miplan-card-section">
                    <h3>Credencial Digital</h3>

                    <div className="digital-credential-card">
                        <div className="credential-top">
                            <div className="credential-logo-block">
                                <img src="/assets/icon.png" alt="Logo" className="credential-mini-logo" />
                                <span>Sweet Medical</span>
                            </div>
                            <span className="credential-chip-icon"><FaIdCard size={24} /></span>
                        </div>

                        <div className="credential-body">
                            <h4 className="credential-patient-name">{planInfo.tipoPaciente}</h4>
                            <div className="credential-row">
                                <span className="credential-label">Obra Social:</span>
                                <span className="credential-value">{planInfo.obraSocial}</span>
                            </div>
                            <div className="credential-row">
                                <span className="credential-label">Nro Afiliado:</span>
                                <span className="credential-value font-mono">{planInfo.nroAfiliado}</span>
                            </div>
                        </div>

                        <div className="credential-footer">
                            <div>
                                <span className="credential-sublabel">PLAN</span>
                                <p className="credential-plan-badge">{planInfo.planNombre}</p>
                            </div>
                            <div className="text-right">
                                <span className="credential-sublabel">VENCE</span>
                                <p className="credential-expiry">{planInfo.vigencia}</p>
                            </div>
                        </div>
                    </div>

                    <div className="credential-info-box">
                        <FaInfoCircle className="info-icon" />
                        <p>Esta credencial digital es válida para presentar en cualquiera de nuestras sedes junto a tu Documento de Identidad.</p>
                    </div>
                </div>

                {/* COLUMNA DERECHA: Buscador con Filtros y Listado Dinámico */}
                <div className="miplan-info-section">
                    <div className="cobertura-search-card">
                        <h3>Consultor de Coberturas por Práctica</h3>
                        <p className="search-instruction">Explorá la cartilla de prestaciones cubiertas por tu {planInfo.planNombre}.</p>

                        <div className="search-form-plan">
                            <div className="search-controls-row">
                                {/* Filtro Select por Cobertura */}
                                <div className="filter-select-wrapper">
                                    <FaFilter className="input-filter-icon" />
                                    <select
                                        value={filtroCobertura}
                                        onChange={(e) => setFiltroCobertura(e.target.value)}
                                        className="plan-filter-select"
                                    >
                                        <option value="todos">Todas las Coberturas</option>
                                        <option value="completo">Total (100%)</option>
                                        <option value="parcial">Parcial (Co-seguros)</option>
                                        <option value="no-cubierto">No Cubiertos</option>
                                    </select>
                                </div>

                                {/* Buscador de Texto */}
                                <div className="search-input-wrapper">
                                    <FaSearch className="input-search-icon" />
                                    <input
                                        type="text"
                                        placeholder="Buscar práctica (ej: Radiografía, Análisis...)"
                                        value={busqueda}
                                        onChange={(e) => setBusqueda(e.target.value)}
                                        className="plan-search-input"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Listado de Prácticas */}
                        <div className="practicas-list-container">
                            {practicasFiltradas.length > 0 ? (
                                practicasFiltradas.map((practica, idx) => (
                                    <div key={idx} className={`search-result-box result-${practica.tipo}`}>
                                        <div className="result-header">
                                            <h4>{practica.nombre}</h4>
                                            <span className={`badge-cobertura status-${practica.tipo}`}>
                                                {practica.cobertura}
                                            </span>
                                        </div>
                                        <p className="result-notes"><strong>Detalle del Plan:</strong> {practica.notas}</p>
                                    </div>
                                ))
                            ) : (
                                /* Caso en que no encuentre la práctica en el mock/backend */
                                <div className="search-result-box result-auditoria">
                                    <div className="result-header">
                                        <h4>"{busqueda}"</h4>
                                        <span className="badge-cobertura status-auditoria">
                                            Sujeto a Auditoría
                                        </span>
                                    </div>
                                    <p className="result-notes">
                                        <strong>Detalle del Plan:</strong> No disponemos de un registro automático para esta práctica bajo los criterios seleccionados. Puede iniciar un trámite de consulta administrativa presencial.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MiPlan;