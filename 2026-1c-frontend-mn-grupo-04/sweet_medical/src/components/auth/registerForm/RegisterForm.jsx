import { useState, useEffect } from "react";
import { obtenerPlanes } from "../../../services/planesService.js";

const TIPOS_USUARIO = [
  { value: "PACIENTE", label: "Paciente" },
  { value: "MEDICO", label: "Médico" }
];

export const RegisterForm = ({ onSubmit, isLoading, error, onBackToLogin }) => {
  const [form, setForm] = useState({
    nombreUsuario: "",
    password: "",
    tipoUsuario: "PACIENTE",
    nombre: "",
    matricula: "",
    dni: "",
    plan: ""
  });
  const [planes, setPlanes] = useState([]);
  const [errorPlanes, setErrorPlanes] = useState("");

  useEffect(() => {
    obtenerPlanes()
      .then(data => setPlanes(data))
      .catch(() => setErrorPlanes("No se pudieron cargar los planes disponibles."));
  }, []);

  const manejarCambio = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form className="login-form" onSubmit={manejarSubmit}>
      <div className="form-group">
        <label htmlFor="reg-nombre">Nombre Completo</label>
        <input
          type="text"
          id="reg-nombre"
          name="nombre"
          className="form-control"
          autoComplete="name"
          value={form.nombre}
          onChange={manejarCambio}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="reg-nombreUsuario">Usuario</label>
        <input
          type="text"
          id="reg-nombreUsuario"
          name="nombreUsuario"
          className="form-control"
          autoComplete="username"
          value={form.nombreUsuario}
          onChange={manejarCambio}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="reg-password">Crear Contraseña</label>
        <input
          type="password"
          id="reg-password"
          name="password"
          className="form-control"
          autoComplete="new-password"
          value={form.password}
          onChange={manejarCambio}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="reg-tipoUsuario">Soy</label>
        <select
          id="reg-tipoUsuario"
          name="tipoUsuario"
          className="form-control"
          value={form.tipoUsuario}
          onChange={manejarCambio}
        >
          {TIPOS_USUARIO.map(tipo => (
            <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
          ))}
        </select>
      </div>

      {form.tipoUsuario === "MEDICO" && (
        <div className="form-group">
          <label htmlFor="reg-matricula">Matrícula</label>
          <input
            type="text"
            id="reg-matricula"
            name="matricula"
            className="form-control"
            value={form.matricula}
            onChange={manejarCambio}
            required
          />
        </div>
      )}

      {form.tipoUsuario === "PACIENTE" && (
        <>
          <div className="form-group">
            <label htmlFor="reg-dni">DNI</label>
            <input
              type="text"
              id="reg-dni"
              name="dni"
              className="form-control"
              value={form.dni}
              onChange={manejarCambio}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-plan">Plan</label>
            <select
              id="reg-plan"
              name="plan"
              className="form-control"
              value={form.plan}
              onChange={manejarCambio}
            >
              <option value="">Seleccionar plan...</option>
              {planes.map(plan => (
                <option key={plan.id || plan._id} value={plan.id || plan._id}>
                  {plan.nombre}
                </option>
              ))}
            </select>
            {errorPlanes && <p className="login-error" role="alert">{errorPlanes}</p>}
          </div>
        </>
      )}

      {error && <p className="login-error" role="alert">{error}</p>}

      <button type="submit" className={`btn-login ${isLoading ? 'btn-loading' : ''}`} disabled={isLoading}>
        {isLoading ? 'Registrando...' : 'Registrarse'}
      </button>
      <button type="button" className="link-button" onClick={onBackToLogin}>
        ‹ Volver al inicio
      </button>
    </form>
  );
};