import React, { useState, useEffect } from 'react';
import { FaCalendarPlus, FaIdCard, FaClipboardList } from 'react-icons/fa';
import api from '../../utils/api';
import { formatearFechaCorta, formatearHora } from '../../utils/formatters';
import AccionesRapidas from '../../components/accionesRapidas/AccionesRapidas.jsx';
import './Home.css';
import { useAuth } from "../../context/AuthContext";

const Home = () => {
  const { usuario } = useAuth();
  const [turnos, setTurnos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!usuario?._id) return;
    setCargando(true);
    let isMounted = true;

    api.get(`/turnos?paciente=${usuario._id}&limit=100`)
      .then(res => {
        if (isMounted) {
          const turnosRaw = res.data.data || [];
          // Filtrar turnos activos (RESERVADO o CONFIRMADO)
          const turnosActivos = turnosRaw
            .filter(t => t.estado === 'RESERVADO' || t.estado === 'CONFIRMADO')
            .map(t => ({
              id: t.idTurno || t._id,
              medico: t.medico?.nombre || 'Médico',
              especialidad: t.especialidad?.nombre || t.especialidad || 'General',
              nroAutorizacion: (t.idTurno || t._id).substring(0, 8).toUpperCase(),
              estado: t.estado,
              fechaHoraInicio: t.fechaHoraInicio
            }));

          setTurnos(turnosActivos);
          setCargando(false);
        }
      })
      .catch(error => {
        console.error("Error al cargar los turnos del home:", error);
        if (isMounted) {
          setCargando(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [usuario?._id]);

  return (
    <div className="home-container">
      <h2 className="home-greeting">¡Bienvenido, {usuario?.nombre}!</h2>

      <section className="home-section">
        <h3 className="home-section-title">Agenda</h3>
        <div className="turnos-carousel">
          {cargando ? (
            <>
              {[1, 2, 3].map((i) => (
                <div key={i} className="agenda-card skeleton">
                  <div className="agenda-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div className="skeleton-line" style={{ width: '80%', height: '1rem' }}></div>
                    <div className="skeleton-line" style={{ width: '60%', height: '0.8rem' }}></div>
                    <div className="skeleton-line" style={{ width: '40%', height: '1.2rem', marginTop: '0.5rem' }}></div>
                  </div>
                  <div className="agenda-card-footer">
                    <div className="skeleton-line" style={{ width: '90%', height: '0.8rem' }}></div>
                  </div>
                </div>
              ))}
            </>
          ) : turnos.length === 0 ? (
            <p className="no-turnos-msg">No tenés turnos programados.</p>
          ) : (
            turnos.map((turno) => (
              <div key={turno.id} className="agenda-card">
                <div className="agenda-card-body">
                  <p className="turno-medico">{turno.medico}</p>
                  <p className="turno-especialidad">{turno.especialidad}</p>
                  <span className={`turno-estado estado-${turno.estado.toLowerCase()}`}>
                    {turno.estado}
                  </span>
                </div>
                <div className="agenda-card-footer">
                  {formatearFechaCorta(turno.fechaHoraInicio)} — {formatearHora(turno.fechaHoraInicio, '')}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="home-section">
        <h3 className="home-section-title">¿Qué necesitás hoy?</h3>
        <AccionesRapidas
          className="acciones-grid"
          itemClassName="accion-card"
          iconClassName="accion-icon"
          labelClassName="accion-label"
          arrowClassName="accion-arrow"
          acciones={[
            { icon: FaCalendarPlus, label: 'Sacar un Turno', path: '/app/busqueda' },
            { icon: FaClipboardList, label: 'Mis Turnos', path: '/app/mis-turnos' },
            { icon: FaIdCard, label: 'Mi Plan', path: '/app/mi-plan' },
          ]}
        />
      </section>
    </div>
  );
};

export default Home;