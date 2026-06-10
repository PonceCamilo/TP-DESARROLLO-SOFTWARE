import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCalendarPlus, FaSearch, FaClipboardList } from 'react-icons/fa';
import { mockTurnosPaciente } from '../../mockdata/turnosData.js';
import './Home.css';
import {useAuth} from "../../context/AuthContext";

const formatFecha = (fechaStr) => {
  const fecha = new Date(fechaStr + 'T00:00:00');
  return fecha.toLocaleDateString('es-AR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).toUpperCase();
};

const Home = () => {
  const navigate = useNavigate();
  const { usuario } = useAuth();

  return (
    <div className="home-container">
      <h2 className="home-greeting">¡Bienvenido/a!, {usuario?.nombre}!</h2>

      <section className="home-section">
        <h3 className="home-section-title">Agenda</h3>
        <div className="turnos-carousel">
          {mockTurnosPaciente.map((turno) => (
            <div key={turno.id} className="agenda-card">
              <div className="agenda-card-body">
                <p className="turno-medico">{turno.medico}</p>
                <p className="turno-especialidad">{turno.especialidad}</p>
                <p className="turno-nro">Nº {turno.nroAutorizacion}</p>
                <span className={`turno-estado estado-${turno.estado.toLowerCase()}`}>
                  {turno.estado}
                </span>
              </div>
              <div className="agenda-card-footer">
                {formatFecha(turno.fecha)} — {turno.hora}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section">
        <h3 className="home-section-title">¿Qué necesitás hoy?</h3>
        <div className="acciones-grid">
          <div className="accion-card" onClick={() => navigate('/app/busqueda')}>
            <FaCalendarPlus className="accion-icon" />
            <span className="accion-label">Sacar un Turno</span>
            <span className="accion-arrow">›</span>
          </div>
          <div className="accion-card" onClick={() => navigate('/app/mis-turnos')}>
            <FaClipboardList className="accion-icon" />
            <span className="accion-label">Mis Turnos</span>
            <span className="accion-arrow">›</span>
          </div>
          <div className="accion-card" onClick={() => navigate('/app/busqueda')}>
            <FaSearch className="accion-icon" />
            <span className="accion-label">Buscar Médico</span>
            <span className="accion-arrow">›</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;