import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBars, FaBell, FaCalendarCheck, FaSignOutAlt} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useNotificaciones } from '../../context/NotificacionesContext';
import {usePreseleccion} from "../../context/PreseleccionContext";
import './Navbar.css';
import '../../index.css';

const Navbar = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();
  const { notificaciones } = useNotificaciones();
  const [animarCampana, setAnimarCampana] = useState(false);
  const { cantidadPreseleccionada } = usePreseleccion();

  const cantidadNoLeidas = notificaciones.filter(n => !n.leida).length;

  const homeRuta = usuario?.rol === 'MEDICO' ? '/app/medico' : '/app';

  useEffect(() => {

    if (cantidadNoLeidas > 0) {
      setAnimarCampana(true);
      const timer = setTimeout(() => {
        setAnimarCampana(false);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [cantidadNoLeidas]);

  const irAPreseleccion = () => {
    navigate('/app/preseleccion');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
      <header className="navbar-bg">
        <nav className="navbar-sweet">
          <div className="navbar-section left">
            <button className="nav-icon-btn hamburger-btn" onClick={onMenuClick}>
              <FaBars color="white" size={20} />
            </button>
            <Link to={homeRuta} className="link-no-style">
              <div className="brand-container">
                <img src="/logo.png" alt="Sweet Medical" className="brand-logo" />
                <h1 className="brand-text">Sweet Medical</h1>
              </div>
            </Link>
          </div>
          <div className="navbar-section center">
            <Link to={`${homeRuta}/nuestros-medicos`} className="nav-link-item" style={{ textDecoration: 'none' }}>
              Nuestros Médicos
            </Link>
            <Link to={usuario?.rol === 'MEDICO' ? '/app/medico/nuestras-sedes' : '/app/sedes'} className="nav-link-item" style={{ textDecoration: 'none' }}>
              Nuestras Sedes
            </Link>
          </div>

          <div className="navbar-section right">
            <button
                className="nav-icon-btn cart-btn"
                title="Notificaciones"
                onClick={() => navigate(`${homeRuta}/notificaciones`)}
            >
              <div className={animarCampana ? 'bell-ringing' : ''} style={{ display: 'flex' }}>
                <FaBell color="white" size={20} />
              </div>

              {cantidadNoLeidas > 0 && (
                  <span className="cart-count animated-pop">
                    {cantidadNoLeidas}
                  </span>
              )}
            </button>

            {usuario?.rol !== 'MEDICO' && (
                <button className="nav-icon-btn cart-btn" onClick={irAPreseleccion} title="Turnos preseleccionados">
                  <FaCalendarCheck color="white" size={20} />
                  {cantidadPreseleccionada > 0 && (
                      <span className="cart-count animated-pop">{cantidadPreseleccionada}</span>
                  )}
                </button>
            )}
            <button className="nav-icon-btn" onClick={handleLogout} title="Cerrar sesión">
              <FaSignOutAlt color="white" size={20} />
            </button>
          </div>
        </nav>
      </header>
  );
};

export default Navbar;