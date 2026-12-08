import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoginForm } from '../../components/auth/loginForm/LoginForm';
import { RegisterForm } from '../../components/auth/registerForm/RegisterForm';
import { ForgotPasswordForm } from '../../components/auth/forgotPasswordForm/ForgotPasswordForm';
import { PageMeta } from '../../components/metadata/PageMeta';
import './LandingPage.css';
import fondoLogin from '../../assets/fondo-login.png';

const SUBTITULOS = {
    login: 'Tu salud, más cerca que nunca.',
    register: 'Completá tus datos para registrarte.',
    forgot: 'Ingresá tu usuario para recuperar el acceso.'
};

const TITULOS = {
    login: 'Iniciar sesión | Sweet Medical',
    register: 'Crear cuenta | Sweet Medical',
    forgot: 'Recuperar contraseña | Sweet Medical'
};

const DESCRIPCIONES = {
    login: 'Ingresá a Sweet Medical para gestionar tus turnos médicos y acceder a tu historial de forma rápida y segura.',
    register: 'Creá tu cuenta en Sweet Medical y empezá a gestionar tus turnos médicos online.',
    forgot: 'Recuperá el acceso a tu cuenta de Sweet Medical.'
};

export default function LandingPage() {
    const navigate = useNavigate();
    const { login, registrar } = useAuth();
    const [view, setView] = useState('login');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const redirigirSegunRol = (usuario) => {
        navigate(usuario.tipoUsuario === 'MEDICO' ? '/app/medico' : '/app');
    };

    const cambiarVista = (nuevaVista) => {
        setError('');
        setView(nuevaVista);
    };

    const handleLogin = ({ nombreUsuario, password }) => {
        setError('');
        setIsLoading(true);

        login(nombreUsuario, password)
          .then((usuario) => redirigirSegunRol(usuario))
          .catch(err => {
              setError(err.response?.data?.mensaje || 'Usuario o contraseña incorrectos.');
          })
          .finally(() => setIsLoading(false));
    };

    const handleRegistro = (datos) => {
        setError('');
        setIsLoading(true);

        registrar(datos)
          .then((usuario) => redirigirSegunRol(usuario))
          .catch(err => {
              setError(err.response?.data?.mensaje || 'No se pudo completar el registro.');
          })
          .finally(() => setIsLoading(false));
    };

    return (
      <div className="landing-layout">
          <PageMeta title={TITULOS[view]} description={DESCRIPCIONES[view]} />

          <div
            className="landing-hero"
            style={{ backgroundImage: `url(${fondoLogin})` }}
            role="img"
            aria-label="Profesional de la salud atendiendo a un paciente"
          >
              <div className="landing-hero-overlay">
                  <h2>Bienvenido a Sweet Medical</h2>
                  <p>Gestiona tus turnos y accede a tu historial médico de forma rápida y segura.</p>
              </div>
          </div>

          <div className="landing-panel">
              <div className="landing-card">
                  <div className="landing-branding">
                      {view === 'login' && (
                        <img src="/logo.png" alt="Logo de Sweet Medical" className="landing-logo" />
                      )}
                      <h1 className="landing-title">Sweet Medical</h1>
                      <p className="landing-subtitle">{SUBTITULOS[view]}</p>
                  </div>

                  {view === 'login' && (
                    <LoginForm
                      onSubmit={handleLogin}
                      isLoading={isLoading}
                      error={error}
                      onForgotPassword={() => cambiarVista('forgot')}
                    />
                  )}

                  {view === 'register' && (
                    <RegisterForm
                      onSubmit={handleRegistro}
                      isLoading={isLoading}
                      error={error}
                      onBackToLogin={() => cambiarVista('login')}
                    />
                  )}

                  {view === 'forgot' && (
                    <ForgotPasswordForm onBackToLogin={() => cambiarVista('login')} />
                  )}
              </div>

              {view === 'login' && (
                <div className="landing-footer">
                    <p>¿No tienes una cuenta?
                        <button type="button" className="link-button" onClick={() => cambiarVista('register')}>
                            Regístrate aquí
                        </button>
                    </p>
                </div>
              )}
          </div>
      </div>
    );
}