import api from '../utils/api';

const sedesService = {

    obtenerSedes: () => {
        return api.get('/sedes')
            .then(response => response.data)
            .catch(error => {
                console.error('Error obteniendo todas las sedes:', error);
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

    agregarSede: (idMedico, idSede) => {
        return api.patch(`/sedes/${idMedico}`, { id: idSede })
            .then(response => response.data)
            .catch(error => {
                console.error(`Error agregando sede ${idSede} al médico ${idMedico}:`, error);
                throw error;
            });
    },

    quitarSede: (idMedico, idSede) => {
        return api.delete(`/sedes/${idMedico}/${idSede}`)
            .then(response => response.data)
            .catch(error => {
                console.error(`Error quitando sede ${idSede} del médico ${idMedico}:`, error);
                throw error;
            });
    },

};

export default sedesService;