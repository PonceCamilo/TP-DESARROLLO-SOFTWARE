import React, { useState, useMemo } from 'react';
import { FaSearch, FaFilter } from 'react-icons/fa';
import { CoberturaCard } from '../coberturaCard/CoberturaCard';
import './ConsultorCoberturas.css';

export const ConsultorCoberturas = ({ coberturas, planNombre, headingId }) => {
  const [busqueda, setBusqueda] = useState('');
  const [filtroCobertura, setFiltroCobertura] = useState('todos');

  const coberturasFiltradas = useMemo(() => {
    return coberturas.filter(c => {
      const coincideTexto = c.nombre?.toLowerCase().includes(busqueda.toLowerCase());
      const coincideFiltro = filtroCobertura === 'todos' || 
        c.nivelCobertura?.replace(/\s+/g, '_').toUpperCase() === filtroCobertura.toUpperCase();
      return coincideTexto && coincideFiltro;
    });
  }, [coberturas, busqueda, filtroCobertura]);

  return (
    <div className="cobertura-search-card">
      <h2 id={headingId}>Consultor de Coberturas por Práctica</h2>
      <p className="search-instruction">
        Explorá la cartilla de prestaciones cubiertas por tu {planNombre}.
      </p>

      <div className="search-form-plan">
        <div className="search-controls-row">
          <div className="filter-select-wrapper">
            <FaFilter className="input-filter-icon" aria-hidden="true" />
            <label htmlFor="filtro-cobertura" className="visually-hidden">
              Filtrar por tipo de cobertura
            </label>
            <select
              id="filtro-cobertura"
              value={filtroCobertura}
              onChange={(e) => setFiltroCobertura(e.target.value)}
              className="plan-filter-select"
            >
              <option value="todos">Todas las Coberturas</option>
              <option value="TOTAL">Total</option>
              <option value="PARCIAL">Parcial</option>
              <option value="NO_CUBIERTA">No Cubierta</option>
            </select>
          </div>

          <div className="search-input-wrapper">
            <FaSearch className="input-search-icon" aria-hidden="true" />
            <label htmlFor="busqueda-practica" className="visually-hidden">
              Buscar práctica
            </label>
            <input
              type="text"
              id="busqueda-practica"
              placeholder="Buscar práctica (ej: Radiografía, Análisis...)"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="plan-search-input"
            />
          </div>
        </div>
      </div>

      <div className="practicas-list-container">
        {coberturasFiltradas.length > 0 ? (
          coberturasFiltradas.map((cobertura) => (
            <CoberturaCard key={cobertura.id} cobertura={cobertura} />
          ))
        ) : (
          <div className="search-result-box result-auditoria">
            <div className="result-header">
              <h3>"{busqueda}"</h3>
              <span className="badge-cobertura status-auditoria">Sin resultados</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};