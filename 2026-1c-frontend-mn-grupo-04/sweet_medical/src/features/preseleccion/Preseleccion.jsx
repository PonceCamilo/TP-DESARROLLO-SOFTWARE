import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTrash, FaCalendarCheck, FaArrowLeft } from 'react-icons/fa';
import './Preseleccion.css';
import turnosService from '../../services/turnosService.js';

const coberturaLabel = {
  total: { texto: 'Cubierto', clase: 'cobertura-total' },
  parcial: { texto: 'Parcial', clase: 'cobertura-parcial' },
  'no cubierta': { texto: 'No cubierto', clase: 'cobertura-no' },
};

const Preseleccion = ({ preseleccion, quitarDePreseleccion, limpiarPreseleccion }) => {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const total = preseleccion.reduce((acc, t) => acc + t.costoPaciente, 0);

  const handleConfirmar = () => {
    if (preseleccion.length === 0) return;

    setCargando(true);
    setError(null);

    const turnoIds = preseleccion.map(t => t.id);

    turnosService.reservarMultiples(turnoIds)
      .then(() => {
        alert(`✅ ${preseleccion.length} turno(s) reservado(s) correctamente.`);
        limpiarPreseleccion();
        navigate('/');
      })
      .catch(err => {
        const mensaje = err.response?.data?.message || err.message || 'Hubo un error al reservar los turnos';
        console.error('Error al reservar:', err);
        setError(mensaje);
        alert(`❌ ${mensaje}`);
      })
      .finally(() => setCargando(false));
  };

  return (
    <div className="preseleccion-container">
      <div className="preseleccion-header">
        <button className="btn-volver" onClick={() => navigate('/busqueda')}>
          <FaArrowLeft /> Seguir buscando
        </button>
        <h2 className="preseleccion-titulo">
          <FaCalendarCheck style={{ marginRight: '0.5rem' }} />
          Mis turnos preseleccionados
        </h2>
      </div>

      {preseleccion.length === 0 ? (
        <div className="preseleccion-vacia">
          <p>No tenés turnos preseleccionados.</p>
          <button className="btn-ir-busqueda" onClick={() => navigate('/busqueda')}>
            Buscar turnos
          </button>
        </div>
      ) : (
        <div className="preseleccion-body">
          <div className="preseleccion-lista">
            {preseleccion.map((turno) => {
              const cob = coberturaLabel[turno.cobertura];
              return (
                <div key={turno.id} className="preseleccion-card">
                  <div className="presel-info">
                    <p className="presel-medico">{turno.medico}</p>
                    <p className="presel-detalle">{turno.especialidad} — {turno.practica}</p>
                    <p className="presel-fecha">
                      📅 {new Date(turno.fecha + 'T00:00:00').toLocaleDateString('es-AR')} — {turno.hora}
                    </p>
                    <p className="presel-sede">📍 {turno.sede}</p>
                  </div>
                  <div className="presel-derecho">
                    <span className={`cobertura-badge ${cob.clase}`}>{cob.texto}</span>
                    <p className="presel-costo">
                      {turno.costoPaciente === 0
                        ? <span className="costo-gratis">Sin cargo</span>
                        : `$ ${turno.costoPaciente.toLocaleString('es-AR')}`
                      }
                    </p>
                    <button
                      className="btn-quitar"
                      onClick={() => quitarDePreseleccion(turno.id)}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="preseleccion-resumen">
            <h3>Resumen</h3>
            <div className="resumen-lineas">
              {preseleccion.map(t => (
                <div key={t.id} className="resumen-linea">
                  <span>{t.medico} ({t.especialidad})</span>
                  <span>
                    {t.costoPaciente === 0
                      ? 'Sin cargo'
                      : `$ ${t.costoPaciente.toLocaleString('es-AR')}`
                    }
                  </span>
                </div>
              ))}
            </div>
            <div className="resumen-total">
              <span>Total a abonar</span>
              <span>$ {total.toLocaleString('es-AR')}</span>
            </div>
            {error && (
              <div style={{ padding: '10px', backgroundColor: '#f8d7da', borderRadius: '4px', color: '#721c24', marginBottom: '10px', marginTop: '10px' }}>
                <p style={{ margin: 0 }}>❌ {error}</p>
              </div>
            )}
            <button
              className="btn-confirmar"
              onClick={handleConfirmar}
              disabled={cargando || preseleccion.length === 0}
              style={{ opacity: cargando ? 0.6 : 1, cursor: cargando ? 'not-allowed' : 'pointer' }}
            >
              {cargando ? '⏳ Procesando...' : 'Solicitar turnos'}
            </button>
            <button
              className="btn-limpiar"
              onClick={limpiarPreseleccion}
              disabled={cargando}
            >
              Vaciar selección
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Preseleccion;
