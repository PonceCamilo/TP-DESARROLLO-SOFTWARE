import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Login.css';
import fondoLogin from '../../assets/fondo-login.png';

export default function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [view, setView] = useState('login');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [dni, setDni] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Simulamos un retraso de red
        setTimeout(() => {
            const usuario = login(dni, password);
            setIsLoading(false);

            if (!usuario) {
                setError('DNI/Email o contraseña incorrectos.');
                return;
            }

            if (usuario.rol === 'MEDICO') {
                navigate('/app/medico');
            } else {
                navigate('/app');
            }
        }, 1000);
    };

    const renderLoginView = () => (
        <>
            <div className="login-branding">
                <img src="/logo.png" alt="Sweet Medical Logo" className="login-logo" />
                <h1 className="login-title">Sweet Medical</h1>
                <p className="login-subtitle">Tu salud, más cerca que nunca.</p>
            </div>
            <form className="login-form" onSubmit={handleLogin}>
                <div className="form-group">
                    <label htmlFor="dni">DNI o Email</label>
                    <input
                        type="text"
                        id="dni"
                        className="form-control"
                        placeholder="Ej: 12345678"
                        value={dni}
                        onChange={(e) => setDni(e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Contraseña</label>
                    <input
                        type="password"
                        id="password"
                        className="form-control"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                {error && <p className="login-error">{error}</p>}
                <button type="submit" className={`btn-login ${isLoading ? 'btn-loading' : ''}`} disabled={isLoading}>
                    {isLoading ? 'Ingresando...' : 'Ingresar'}
                </button>
                <button type="button" className="link-button" onClick={() => setView('forgot')}>
                    ¿Olvidaste tu contraseña?
                </button>
            </form>
            <div className="login-hints">
                <p className="login-hints-title">Usuarios de prueba:</p>
                <p>👤 Paciente — DNI: <strong>12345678</strong></p>
                <p>🩺 Médico &nbsp;&nbsp;— DNI: <strong>87654321</strong></p>
                <p>🔑 Contraseña: <strong>password</strong></p>
            </div>
        </>
    );

    const renderRegisterView = () => (
        <>
            <div className="login-branding">
                <h2 className="login-title">Crear Cuenta</h2>
                <p className="login-subtitle">Completa tus datos para registrarte.</p>
            </div>
            <form className="login-form">
                <div className="form-group">
                    <label htmlFor="reg-name">Nombre Completo</label>
                    <input type="text" id="reg-name" className="form-control" />
                </div>
                <div className="form-group">
                    <label htmlFor="reg-email">Email</label>
                    <input type="email" id="reg-email" className="form-control" />
                </div>
                <div className="form-group">
                    <label htmlFor="reg-password">Crear Contraseña</label>
                    <input type="password" id="reg-password" className="form-control" />
                </div>
                <button type="submit" className="btn-login">
                    Registrarse
                </button>
                <button type="button" className="link-button" onClick={() => setView('login')}>
                    ‹ Volver al inicio
                </button>
            </form>
        </>
    );

    const renderForgotView = () => (
        <>
            <div className="login-branding">
                <h2 className="login-title">Recuperar Contraseña</h2>
                <p className="login-subtitle">Ingresa tu DNI o email para enviarte las instrucciones.</p>
            </div>
            <form className="login-form">
                <div className="form-group">
                    <label htmlFor="rec-email">DNI o Email</label>
                    <input type="text" id="rec-email" className="form-control" />
                </div>
                <button type="submit" className="btn-login">
                    Enviar Instrucciones
                </button>
                <button type="button" className="link-button" onClick={() => setView('login')}>
                    ‹ Volver al inicio
                </button>
            </form>
        </>
    );

    return (
        <div className="login-split-layout">
            <div
                className="login-image-section"
                style={{ backgroundImage: `url(${fondoLogin})` }}
            >
                <div className="login-image-overlay">
                    <h2>Bienvenido a Sweet Medical</h2>
                    <p>Gestiona tus turnos y accede a tu historial médico de forma rápida y segura.</p>
                </div>
            </div>

            <div className="login-form-section">
                <div className="login-container">
                    {view === 'login' && renderLoginView()}
                    {view === 'register' && renderRegisterView()}
                    {view === 'forgot' && renderForgotView()}
                </div>

                {view === 'login' && (
                    <div className="login-footer">
                        <p>¿No tienes una cuenta?
                            <button type="button" className="link-button" onClick={() => setView('register')}>
                                Regístrate aquí
                            </button>
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}