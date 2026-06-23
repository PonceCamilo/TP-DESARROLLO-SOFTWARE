export const ForgotPasswordForm = ({ onBackToLogin }) => {
  const manejarSubmit = (e) => {
    e.preventDefault();
    // TODO: Hacer funcionalidad en el back y después conectar
  };

  return (
    <form className="login-form" onSubmit={manejarSubmit}>
      <div className="form-group">
        <label htmlFor="rec-email">DNI o Email</label>
        <input type="text" id="rec-email" name="email" className="form-control" autoComplete="email" />
      </div>
      <button type="submit" className="btn-login">
        Enviar Instrucciones
      </button>
      <button type="button" className="link-button" onClick={onBackToLogin}>
        ‹ Volver al inicio
      </button>
    </form>
  );
};