import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

export default function Login() {
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault(); // Evita que el formulario recargue la página
        // En un futuro, aquí iría la lógica de autenticación
        // Por ahora, solo navegamos a la página principal de la app
        navigate('/app');
    };

    return (
        <div className="login-page-wrapper">
            <div className="login-container">
                <div className="login-branding">
                    <img src="/logo.png" alt="Sweet Medical Logo" className="login-logo" />
                    <h1 className="login-title">Sweet Medical</h1>
                    <p className="login-subtitle">Tu salud, más cerca que nunca.</p>
                </div>

                <form className="login-form" onSubmit={handleLogin}>
                    <div className="form-group">
                        <label htmlFor="dni">DNI o Email</label>
                        <input type="text" id="dni" className="form-control" defaultValue="12345678" />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Contraseña</label>
                        <input type="password" id="password" className="form-control" defaultValue="password" />
                    </div>
                    <button type="submit" className="btn-login">
                        Ingresar
                    </button>
                    <a href="#" className="forgot-password-link">
                        ¿Olvidaste tu contraseña?
                    </a>
                </form>
            </div>
            <div className="login-footer">
                <p>¿No tienes una cuenta? <a href="#">Regístrate aquí</a></p>
            </div>
        </div>
    );
}