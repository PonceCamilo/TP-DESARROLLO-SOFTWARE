import api from "../utils/api.js";

export const registrarUsuario = (datos) => {
  return api.post("/api/auth/registro", datos).then(response => response.data);
};

export const loginUsuario = (nombreUsuario, password) => {
  return api.post("/api/auth/login", { nombreUsuario, password }).then(response => response.data);
};