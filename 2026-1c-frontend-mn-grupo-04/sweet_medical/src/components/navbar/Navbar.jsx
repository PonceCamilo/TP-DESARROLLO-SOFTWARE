import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBars, FaBell, FaCalendarCheck, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';
import '../../index.css';

const Navbar = ({ preseleccion, onMenuClick }) => {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();
  
  // Simulamos tener 3 notificaciones sin leer
  const [cantidadNotificaciones, setCantidadNotificaciones] = useState(3);
  const [animarCampana, setAnimarCampana] = useState(false);

  const homeRuta = usuario?.rol === 'MEDICO' ? '/app/medico' : '/app';

  useEffect(() => {
    // Al cargar el componente (iniciar sesión), disparamos la animación
    if (cantidadNotificaciones > 0) {
      setAnimarCampana(true);
      
      // Quitamos la clase de animación después de que termine para que pueda volver a usarse
      const timer = setTimeout(() => {
        setAnimarCampana(false);
      }, 2000); // 2 segundos dura la animación del ring

      return () => clearTimeout(timer);
    }
  }, [cantidadNotificaciones]);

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
          {/* en moviles esta sección no se ve*/}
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
              {/* Le agregamos la clase de animación dinámicamente al ícono de la campana */}
              <div className={animarCampana ? 'bell-ringing' : ''} style={{ display: 'flex' }}>
                <FaBell color="white" size={20} />
              </div>
              
              {cantidadNotificaciones > 0 && (
                  <span className="cart-count animated-pop">
                    {cantidadNotificaciones}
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