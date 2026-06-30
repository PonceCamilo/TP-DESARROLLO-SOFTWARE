import React from 'react';
import './CoberturaCard.css';
import {claseSegunNivel} from "../../../utils/coberturasHelper";

export const CoberturaCard = ({ cobertura }) => {
  const clase = claseSegunNivel(cobertura.nivelCobertura);

  return (
    <div className={`search-result-box result-${clase}`}>
      <div className="result-header">
        <h3>{cobertura.nombre}</h3>
        <span className={`badge-cobertura status-${clase}`}>
          {cobertura.nivelCobertura}
        </span>
      </div>
      <dl className="result-details">
        {cobertura.tipo && (
          <div className="result-detail-item">
            <dt>Tipo</dt>
            <dd>{cobertura.tipo}</dd>
          </div>
        )}
        {cobertura.duracion != null && (
          <div className="result-detail-item">
            <dt>Duración</dt>
            <dd>{cobertura.duracion} min</dd>
          </div>
        )}
        {cobertura.costo != null && (
          <div className="result-detail-item">
            <dt>Costo</dt>
            <dd>{cobertura.costo}</dd>
          </div>
        )}
      </dl>
    </div>
  );
};