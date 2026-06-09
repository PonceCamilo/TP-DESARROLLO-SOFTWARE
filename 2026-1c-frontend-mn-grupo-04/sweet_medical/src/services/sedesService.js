import api from '../utils/api.js'

const sedesService = {
    obtenerSedes: () => {
        return api.get('/sedes')
            .then(response => response.data)
            .catch(error => {
                console.error('Error obteniendo sedes:', error);
                throw error;
            });
    }
}

export default sedesService;