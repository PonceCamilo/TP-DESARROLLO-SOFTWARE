import api from '../utils/api.js'

const practicasService = {
    obtenerPracticas: () => {
        return api.get('/practicas')
            .then(response => response.data)
            .catch(error => {
                console.error('Error obteniendo turnos disponibles:', error);
                throw error;
            });
    }
}

export default practicasService;