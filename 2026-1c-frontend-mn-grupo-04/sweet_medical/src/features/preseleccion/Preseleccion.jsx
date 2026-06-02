import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTrash, FaCalendarCheck, FaArrowLeft } from 'react-icons/fa';
import './Preseleccion.css';

const coberturaLabel = {
  total: { texto: 'Cubierto', clase: 'cobertura-total' },
  parcial: { texto: 'Parcial', clase: 'cobertura-parcial' },
  'no cubierta': { texto: 'No cubierto', clase: 'cobertura-no' },
};

const Preseleccion = ({ preseleccion, quitarDePreseleccion, limpiarPreseleccion }) => {
  const navigate = useNavigate();

  const total = preseleccion.reduce((acc, t) => acc + t.costoPaciente, 0);

  const handleConfirmar = () => {
    if (preseleccion.length === 0) return;
    alert(`✅ Solicitud enviada para ${preseleccion.length} turno(s). Recibirás una notificación de confirmación.`);
    limpiarPreseleccion();
    navigate('/');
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
            <button className="btn-confirmar" onClick={handleConfirmar}>
              Solicitar turnos
            </button>
            <button className="btn-limpiar" onClick={limpiarPreseleccion}>
              Vaciar selección
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Preseleccion;
