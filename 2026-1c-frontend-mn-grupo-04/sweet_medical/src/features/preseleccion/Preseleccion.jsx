import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTrash, FaCalendarCheck, FaArrowLeft } from 'react-icons/fa';
import './Preseleccion.css';
import turnosService from '../../services/turnosService.js';
import { usePreseleccion } from "../../context/PreseleccionContext";
import {useAuth} from "../../context/AuthContext";


const Preseleccion = () => {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const { preseleccion, limpiarPreseleccion, quitarDePreseleccion } = usePreseleccion();
  const { usuario } = useAuth();

  const total = preseleccion.reduce((acc, t) => acc + t.costo, 0);

  const handleConfirmar = () => {
    if (preseleccion.length === 0) return;

    setCargando(true);
    setError(null);

    const cantidadReservada = preseleccion.length;

    turnosService.reservarMultiples(preseleccion)
    // Adjuntar paciente a cada turno antes de enviar
    const turnosConPaciente = preseleccion.map(turno => ({
      ...turno,
      paciente: usuario  // el objeto paciente que espera el backend
    }));

    turnosService.reservarMultiples(turnosConPaciente)
      .then(() => {
        setSuccessMessage(`Reservaste ${cantidadReservada} turno(s) correctamente. Podés ver el detalle en "Mis Turnos".`);
        limpiarPreseleccion();
      })
      .catch(err => {
        const mensaje = err.response?.data?.message || err.message || 'Hubo un error al reservar los turnos';
        console.error('Error al reservar:', err);
        setError(mensaje);
      })
      .finally(() => setCargando(false));
  };

  return (
    <div className="preseleccion-container">
      <div className="preseleccion-header">
        <button className="btn-volver" onClick={() => navigate('/app/busqueda')}>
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
          <button className="btn-ir-busqueda" onClick={() => navigate('/app/busqueda')}>
            Buscar turnos
          </button>
        </div>
      ) : (
        <div className="preseleccion-body">
          <div className="preseleccion-lista">
            {preseleccion.map((turno) => {
              return (
                <div key={turno.idTurno} className="preseleccion-card">
                  <div className="presel-info">
                    <p className="presel-medico">{turno.medico.nombre}</p>
                    <p className="presel-detalle">{turno.practica.nombre}</p>
                    <p className="presel-fecha">
                      📅 {new Date(turno.fechaHoraInicio).toLocaleString('es-AR', {
                      dateStyle: 'short',
                      timeStyle: 'short'
                    })}
                    </p>
                    <p className="presel-sede">📍 {turno.sede.nombre}</p>
                  </div>
                  <div className="presel-derecho">
                    <p className="presel-costo">
                      {turno.costo === 0
                        ? <span className="costo-gratis">Sin cargo</span>
                        : `$ ${turno.costo.toLocaleString('es-AR')}`
                      }
                    </p>
                    <button
                      className="btn-quitar"
                      onClick={() => quitarDePreseleccion(turno.idTurno)}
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
                <div key={t.idTurno} className="resumen-linea">
                  <span>{t.medico.nombre}</span>
                  <span>
                    {t.costo === 0
                      ? 'Sin cargo'
                      : `$ ${t.costo.toLocaleString('es-AR')}`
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

      {successMessage && (
        <div className="modal-overlay">
          <div className="modal-content success-modal">
            <div className="success-icon-circle">✓</div>
            <h3>¡Reserva Exitosa!</h3>
            <p>{successMessage}</p>
            <button className="btn-modal-close" onClick={() => { setSuccessMessage(null); navigate('/app'); }}>
              Volver al Inicio
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Preseleccion;
