import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FaHome, FaIdCard, FaCalendarAlt,
  FaStethoscope, FaClipboardList, FaSearch,
  FaCalendarCheck, FaUserInjured, FaHistory,
  FaClock,FaHospital, FaMapMarkerAlt, FaUserMd
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

const menuItemsPaciente = [
  { label: 'Inicio', icon: <FaHome />, path: '/app' },
  {
    section: 'TURNOS',
    items: [
      { label: 'Buscar Turno', icon: <FaSearch />, path: '/app/busqueda' },
      { label: 'Mis Turnos', icon: <FaCalendarAlt />, path: '/app/mis-turnos' },
    ]
  },
  {
    section: 'ATENCIÓN MÉDICA',
    items: [
      { label: 'Mi plan', icon: <FaIdCard />, path: '/app/mi-plan' },
      { label: 'Historial', icon: <FaClipboardList />, path: '/app/historial' },
    ]
  },
  {
    section: 'INSTITUCIÓN',
    mobileOnly: true,
    items: [
      { label: 'Nuestros Médicos', icon: <FaUserMd />, path: '/app/nuestros-medicos' },
      { label: 'Nuestras Sedes', icon: <FaMapMarkerAlt />, path: '/app/sedes' },
    ]
  },
];

const menuItemsMedico = [
  { label: 'Inicio', icon: <FaHome />, path: '/app/medico' },
  {
    section: 'AGENDA',
    items: [
      { label: 'Mis Turnos', icon: <FaCalendarCheck />, path: '/app/medico/mis-turnos' },
    ]
  },
  {
    section: 'HISTORIAL',
    items: [
      { label: 'Historial de Turnos', icon: <FaHistory />, path: '/app/medico/historial' },
      { label: 'Historial de Pacientes', icon: <FaUserInjured />, path: '/app/medico/historial-pacientes' },
    ]
  },
  {
    section: 'GESTIÓN MÉDICA',
    items: [
      { label: 'Disponibilidades', icon: <FaClock />, path: '/app/medico/disponibilidades' },
      { label: 'Servicios', icon: <FaStethoscope />, path: '/app/medico/servicios' },
      { label: 'Mis Sedes', icon: <FaHospital />, path: '/app/medico/sedes' },
    ]
  },
  {
    section: 'INSTITUCIÓN',
    mobileOnly: true,
    items: [
      { label: 'Nuestros Médicos', icon: <FaUserMd />, path: '/app/medico/nuestros-medicos' },
      { label: 'Nuestras Sedes', icon: <FaMapMarkerAlt />, path: '/app/medico/nuestras-sedes' },
    ]
  },
];

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { usuario } = useAuth();

  const menuItems = usuario?.rol === 'MEDICO' ? menuItemsMedico : menuItemsPaciente;

  const avatarLetra = usuario?.nombre ? usuario.nombre.charAt(0).toUpperCase() : '?';
  const subtitulo = usuario?.rol === 'MEDICO' ? "Médico" : usuario?.plan?.nombre;

  return (
      <>
        <div
            className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
            onClick={onClose}
        ></div>
        <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
          <div className="sidebar-user">
            <div className="user-avatar">{avatarLetra}</div>
            <div className="user-info">
              <span className="user-name">{usuario?.nombre || 'Usuario'}</span>
              <span className="user-plan">{subtitulo}</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            {menuItems.map((item, idx) => {
              if (item.section) {
                return (
                    <div key={idx} className={item.mobileOnly ? 'sidebar-mobile-only' : ''}>
                      <p className="sidebar-section-label">{item.section}</p>
                      {item.items.map((sub, subIdx) => (
                          <Link
                              key={subIdx}
                              to={sub.path}
                              className={`sidebar-link ${location.pathname === sub.path ? 'active' : ''}`}
                              onClick={onClose}
                          >
                            <span className="sidebar-icon">{sub.icon}</span>
                            {sub.label}
                          </Link>
                      ))}
                    </div>
                );
              }
              return (
                  <Link
                      key={idx}
                      to={item.path}
                      className={`sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
                      onClick={onClose}
                  >
                    <span className="sidebar-icon">{item.icon}</span>
                    {item.label}
                  </Link>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <a 
              href="https://sanlorenzo.com.ar/asociate" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="easter-egg-link"
              title="¡Vamos Ciclón!"
            >
              <img src="/cuervo.png" alt="Sweet Medical" className="sidebar-footer-logo" />
            </a>
          </div>
        </aside>
      </>
  );
};

export default Sidebar;