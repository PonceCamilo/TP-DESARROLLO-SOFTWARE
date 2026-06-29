import api from '../utils/api.js'

const medicosService = {
    obtenerMedicos: () => {
        return api.get('/medicos')
            .then(response => response.data)
            .catch(error => {
                console.error('Error obteniendo medicos:', error);
                throw error;
            });
    },

    obtenerSedesDeMedico: (idMedico) => {
        return api.get(`/medicos/${idMedico}`)
            .then(response => response.data.sedes ?? [])
            .catch(error => {
                console.error(`Error obteniendo sedes del médico ${idMedico}:`, error);
                throw error;
            });
    },

    obtenerMedicoPorId: (idMedico) => {
        return api.get(`/medicos/${idMedico}`)
            .then(response => response.data)
            .catch(error => {
                console.error('Error obteniendo medico:', error);
                throw error;
            });
    },
}

export default medicosService;