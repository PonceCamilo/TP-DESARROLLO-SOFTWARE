import React from 'react';
import { FaIdCard, FaInfoCircle } from 'react-icons/fa';
import './CredencialDigital.css';

const VIGENCIA_PLACEHOLDER = '01/2028'; // TODO: reemplazar cuando el back exponga la vigencia real del plan

export const CredencialDigital = ({ planInfo }) => {
  return (
    <div className="credential-container">
      <div className="digital-credential-card">
        <div className="credential-top">
          <div className="credential-logo-block">
            <div className="credential-logo-wrapper">
              <img src="/icon.png" alt="Logotipo de Sweet Medical" className="credential-mini-logo" />
            </div>
            <span>Sweet Medical</span>
          </div>
          <span className="credential-chip-icon" aria-hidden="true">
            <FaIdCard size={28} />
          </span>
        </div>

        <div className="credential-body">
          <h3 className="credential-patient-name">{planInfo.tipoPaciente}</h3>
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
            <p className="credential-expiry">{planInfo.vigencia || VIGENCIA_PLACEHOLDER}</p>
          </div>
        </div>
      </div>

      <div className="credential-info-box">
        <FaInfoCircle className="info-icon" aria-hidden="true" />
        <p>Esta credencial digital es válida para presentar en cualquiera de nuestras sedes junto a tu Documento de Identidad.</p>
      </div>
    </div>
  );
};