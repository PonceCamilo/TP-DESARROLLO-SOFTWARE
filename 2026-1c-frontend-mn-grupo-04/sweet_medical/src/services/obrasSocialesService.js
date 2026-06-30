import api from "../utils/api.js";

const obrasSocialesService = {
  obtenerObraSocialPorId: (id) => {
    return api.get(`/obras-sociales/${id}`).then(response => response.data);
  }
}

export default obrasSocialesService
