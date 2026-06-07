import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaHome, FaIdCard, FaCalendarAlt, FaUserMd, FaStethoscope, FaClipboardList, FaSearch } from 'react-icons/fa';
import './Sidebar.css';

const menuItems = [
  { label: 'Inicio', icon: <FaHome />, path: '/app' },
  {
    section: 'CREDENCIAL',
    items: [
      { label: 'Credencial Virtual', icon: <FaIdCard />, path: '/app/credencial' },
    ]
  },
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
      { label: 'Médicos', icon: <FaUserMd />, path: '/app/medicos' },
      { label: 'Especialidades', icon: <FaStethoscope />, path: '/app/especialidades' },
      { label: 'Historial', icon: <FaClipboardList />, path: '/app/historial' },
    ]
  },
];

const Sidebar = () => {
  const location = useLocation();

  return (
    <aside className="sidebar">
      <div className="sidebar-user">
        <div className="user-avatar">P</div>
        <div className="user-info">
          <span className="user-name">Paciente</span>
          <span className="user-plan">Plan Básico</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item, idx) => {
          if (item.section) {
            return (
              <div key={idx}>
                <p className="sidebar-section-label">{item.section}</p>
                {item.items.map((sub, subIdx) => (
                  <Link
                    key={subIdx}
                    to={sub.path}
                    className={`sidebar-link ${location.pathname === sub.path ? 'active' : ''}`}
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
            >
              <span className="sidebar-icon">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <img src="/cuervo.png" alt="Sweet Medical" className="sidebar-footer-logo" />
      </div>
    </aside>
  );
};

export default Sidebar;