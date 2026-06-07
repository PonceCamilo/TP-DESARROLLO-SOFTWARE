import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBell, FaCalendarCheck, FaSignOutAlt } from 'react-icons/fa';
import './Navbar.css';
import '../../index.css';

const Navbar = ({ preseleccion }) => {
  const navigate = useNavigate();

  const irAPreseleccion = () => {
    navigate('/app/preseleccion');
  };

  return (
    <header className="navbar-bg">
      <nav className="navbar-sweet">
        <div className="navbar-section left">
          <Link to="/app" className="link-no-style">
            <div className="brand-container">
              <img src="/logo.png" alt="Sweet Medical" className="brand-logo" />
              <h1 className="brand-text">Sweet Medical</h1>
            </div>
          </Link>
        </div>

        <div className="navbar-section center">
          <span className="nav-link-item">Nuestros Médicos</span>
          <Link to="/app/sedes" className="nav-link-item" style={{ textDecoration: 'none' }}>
            Nuestras Sedes
          </Link>
        </div>

        <div className="navbar-section right">
          <button className="nav-icon-btn">
            <FaBell color="white" size={20} />
          </button>
          <button className="nav-icon-btn cart-btn" onClick={irAPreseleccion}>
            <FaCalendarCheck color="white" size={20} />
            {preseleccion.length > 0 && (
              <span className="cart-count">{preseleccion.length}</span>
            )}
          </button>
          <button className="nav-icon-btn">
            <FaSignOutAlt color="white" size={20} />
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;