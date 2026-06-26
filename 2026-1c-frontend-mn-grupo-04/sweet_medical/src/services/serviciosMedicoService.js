import api from '../utils/api.js'

const serviciosMedicoService = {
    agregarEspecialidad: (idMedico, idEspecialidad) => {
        return api.patch(`/especialidades/medico/${idMedico}`, { id: idEspecialidad })
            .then(response => response.data)
            .catch(error => {
                console.error('Error agregando especialidad:', error);
                throw error;
            });
    },

    eliminarEspecialidad: (idMedico, idEspecialidad) => {
        return api.delete(`/especialidades/medico/${idMedico}`, { data: { idEspecialidad } })
            .then(response => response.data)
            .catch(error => {
                console.error('Error eliminando especialidad:', error);
                throw error;
            });
    },

    agregarPractica: (idMedico, idPractica) => {
        return api.patch(`/practicas/medico/${idMedico}`, { id: idPractica })
            .then(response => response.data)
            .catch(error => {
                console.error('Error agregando practica al medico:', error);
                throw error;
            });
    },

    eliminarPractica: (idMedico, idPractica) => {
        return api.delete(`/practicas/medico/${idMedico}`, { data: { idPractica } })
            .then(response => response.data)
            .catch(error => {
                console.error('Error eliminando practica del medico:', error);
                throw error;
            });
    }
}

export default serviciosMedicoService;