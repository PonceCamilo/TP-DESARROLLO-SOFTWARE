import api from '../utils/api.js'

const medicosService = {
    obtenerMedicos: () => {
        return api.get('/medicos')
            .then(response => response.data)
            .catch(error => {
                console.error('Error obteniendo medicos:', error);
                throw error;
            });
    }
}

export default medicosService;