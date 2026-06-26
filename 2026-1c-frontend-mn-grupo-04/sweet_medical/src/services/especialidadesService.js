import api from '../utils/api.js'

const especialidadesService = {
    obtenerEspecialidades: () => {
        return api.get('/especialidades')
            .then(response => response.data)
            .catch(error => {
                console.error('Error obteniendo especialidades:', error);
                throw error;
            });
    }
}

export default especialidadesService;