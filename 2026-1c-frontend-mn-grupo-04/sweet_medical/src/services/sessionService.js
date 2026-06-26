import api from '../utils/api.js'; // <-- Importamos TU instancia de axios configurada

export const guardarSesion = ({ token, usuario }) => {
  localStorage.setItem("authToken", token);
  localStorage.setItem("username", usuario.nombreUsuario);
  localStorage.setItem("usuario", JSON.stringify(usuario));
};

export const obtenerUsuario = () => {
  const token = localStorage.getItem("authToken");

  if (!token) return Promise.resolve(null);

  return api.get("/usuarios/me")
      .then(() => {
        const usuarioGuardado = localStorage.getItem("usuario");
        return usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
      })
      .catch((error) => {
        console.error("Error al validar la sesión en el backend:", error);
        cerrarSesion();
        return null;
      });
};

export const cerrarSesion = () => {
  localStorage.removeItem("authToken");
  localStorage.removeItem("username");
  localStorage.removeItem("usuario");
};

export const haySesionActiva = () => !!localStorage.getItem("authToken");