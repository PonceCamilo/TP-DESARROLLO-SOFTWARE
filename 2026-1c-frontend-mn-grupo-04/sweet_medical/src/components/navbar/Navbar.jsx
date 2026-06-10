import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBars, FaBell, FaCalendarCheck, FaSignOutAlt, FaUserMd, FaHospital } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';
import '../../index.css';

const Navbar = ({ preseleccion, onMenuClick }) => {
  const navigate = useNavigate();
  const { usuario, logout, notificaciones } = useAuth();
  const [animarCampana, setAnimarCampana] = useState(false);

  // Calculamos el número de notificaciones no leídas desde el contexto
  const cantidadNoLeidas = notificaciones.filter(n => !n.leida).length;

  const homeRuta = usuario?.rol === 'MEDICO' ? '/app/medico' : '/app';

  useEffect(() => {
    // La animación se dispara si hay notificaciones no leídas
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
            <Link to="/app/sedes" className="nav-link-item" style={{ textDecoration: 'none' }}>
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
                  {preseleccion.length > 0 && (
                      <span className="cart-count animated-pop">{preseleccion.length}</span>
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