import React, { useState, useEffect } from 'react';
import sedesService from '../../services/sedesService';
import './Sedes.css';

export default function Sedes() {
    const [sedes, setSedes] = useState([]);
    const [sedeSeleccionada, setSedeSeleccionada] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        let isMounted = true;
        sedesService.obtenerSedes()
          .then(data => {
              if (isMounted) {
                  setSedes(data || []);
                  if (data && data.length > 0) {
                      setSedeSeleccionada(data[0]);
                  }
                  setCargando(false);
              }
          })
          .catch(err => {
              console.error("Error al cargar sedes:", err);
              if (isMounted) {
                  setCargando(false);
              }
          });
        return () => { isMounted = false; };
    }, []);

    if (cargando) {
        return (
          <div className="sedes-container">
              <section className="sedes-section">
                  <header className="sedes-header">
                      <h3>Nuestras Sedes</h3>
                      <p>Cargando sedes...</p>
                  </header>

                  {/* Contenedor del spinner con su cierre correcto */}
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                      <div className="spinner-sedes" style={{ width: '30px', height: '30px', border: '3px solid #ccc', borderTopColor: 'var(--primary-red)', borderRadius: '50%', animation: 'spin-sedes 1s linear infinite' }}></div>
                  </div>

                  <div className="map-container">
                      <div className="map-selector">
                          {[1, 2, 3].map(i => (
                            <div key={i} className="skeleton-line" style={{ width: '100%', height: '2.5rem', borderRadius: '6px', marginBottom: '0.5rem' }}></div>
                          ))}
                      </div>
                      <div className="map-info" style={{ border: 'none', padding: 0 }}>
                          <div className="skeleton-line" style={{ width: '40%', height: '1.2rem', marginBottom: '1rem' }}></div>
                      </div>
                      <div className="map-responsive-wrapper" style={{ background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <div className="skeleton-box" style={{ width: '100%', height: '450px', borderRadius: '8px' }}></div>
                      </div>
                  </div>
              </section>
          </div>
        );
    }

    if (sedes.length === 0) {
        return (
          <div className="sedes-container">
              <section className="sedes-section">
                  <header className="sedes-header">
                      <h3>Nuestras Sedes</h3>
                      <p>No hay sedes disponibles en este momento.</p>
                  </header>
              </section>
          </div>
        );
    }

    return (
      <div className="sedes-container">
          <section className="sedes-section">
              <header className="sedes-header">
                  <h3>Nuestras Sedes</h3>
                  <p>Selecciona una sede para ver su ubicación en el mapa.</p>
              </header>
              <div className="map-container">
                  <div className="map-selector">
                      {sedes.map(sede => {
                          const isSelected = (sedeSeleccionada?.id || sedeSeleccionada?._id) === (sede.id || sede._id);
                          return (
                            <button
                              key={sede.id || sede._id}
                              className={`btn-sede ${isSelected ? 'active' : ''}`}
                              onClick={() => setSedeSeleccionada(sede)}
                            >
                                {sede.nombre}
                            </button>
                          );
                      })}
                  </div>
                  {sedeSeleccionada && (
                    <>
                        <div className="map-info">
                            <p><strong>Dirección:</strong> {sedeSeleccionada.direccion}</p>
                        </div>
                        {sedeSeleccionada.iframeSrc && (
                          <div className="map-responsive-wrapper">
                              <iframe
                                key={sedeSeleccionada.id || sedeSeleccionada._id}
                                src={sedeSeleccionada.iframeSrc}
                                width="600"
                                height="450"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title={`Mapa de ${sedeSeleccionada.nombre}`}
                              ></iframe>
                          </div>
                        )}
                    </>
                  )}
              </div>
          </section>
      </div>
    );
}