import api from "../utils/api.js";

export const obtenerPlanes = () => {
  return api.get("/planes").then(response => response.data);
};