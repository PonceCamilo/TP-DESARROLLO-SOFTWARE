import { useState } from "react";

export const LoginForm = ({ onSubmit, isLoading, error, onForgotPassword }) => {
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [password, setPassword] = useState("");

  const manejarSubmit = (e) => {
    e.preventDefault();
    onSubmit({ nombreUsuario, password });
  };

  return (
    <form className="login-form" onSubmit={manejarSubmit}>
      <div className="form-group">
        <label htmlFor="nombreUsuario">Usuario</label>
        <input
          type="text"
          id="nombreUsuario"
          name="nombreUsuario"
          className="form-control"
          placeholder="Tu nombre de usuario"
          autoComplete="username"
          value={nombreUsuario}
          onChange={(e) => setNombreUsuario(e.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="password">Contraseña</label>
        <input
          type="password"
          id="password"
          name="password"
          className="form-control"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      {error && <p className="login-error" role="alert">{error}</p>}
      <button type="submit" className={`btn-login ${isLoading ? 'btn-loading' : ''}`} disabled={isLoading}>
        {isLoading ? 'Ingresando...' : 'Ingresar'}
      </button>
      <button type="button" className="link-button" onClick={onForgotPassword}>
        ¿Olvidaste tu contraseña?
      </button>
    </form>
  );
};