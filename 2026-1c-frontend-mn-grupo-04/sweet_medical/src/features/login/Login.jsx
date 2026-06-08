import React, {useState} from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import fondoLogin from '../../assets/fondo-login.jpeg';

export default function Login() {
    const navigate = useNavigate();
    const [view, setView] = useState('login');
    const [isLoading, setIsLoading] = useState(false); // Nuevo estado de carga

    const handleLogin = (e) => {
        e.preventDefault();
        setIsLoading(true); // Iniciamos el estado de carga
        
        // Simulamos un retraso de red
        setTimeout(() => {
            setIsLoading(false);
            navigate('/app');
        }, 2500); // Aumentamos el tiempo para apreciar la animación
    };

    const DnaSpinner = () => (
        <div className="dna-spinner">
            <div className="row row-1">
                {Array.from({ length: 10 }).map((_, i) => <span key={i}></span>)}
            </div>
            <div className="row row-2">
                {Array.from({ length: 10 }).map((_, i) => <span key={i}></span>)}
            </div>
        </div>
    );

    // --- Vistas de renderizado ---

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
                    <input type="text" id="dni" className="form-control" defaultValue="12345678" />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Contraseña</label>
                    <input type="password" id="password" className="form-control" defaultValue="password" />
                </div>
                <button type="submit" className="btn-login" disabled={isLoading}>
                    {isLoading ? <DnaSpinner /> : 'Ingresar'}
                </button>
                <button type="button" className="link-button" onClick={() => setView('forgot')}>
                    ¿Olvidaste tu contraseña?
                </button>
            </form>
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
                    {/* Aquí está la lógica principal: muestra una vista a la vez */}
                    {view === 'login' && renderLoginView()}
                    {view === 'register' && renderRegisterView()}
                    {view === 'forgot' && renderForgotView()}
                </div>

                {/* El footer solo se muestra en la vista de login */}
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