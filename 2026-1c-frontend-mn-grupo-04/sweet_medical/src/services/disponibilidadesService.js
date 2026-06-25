import api from '../utils/api';

const disponibilidadesService = {
    obtenerPorMedico: (medicoId) =>
        api.get(`/disponibilidades/medico/${medicoId}`).then(r => r.data).catch(() => []),

    crear: (payload) =>
        api.post('/disponibilidades', payload).then(r => r.data),

    modificar: (id, payload) =>
        api.patch(`/disponibilidades/${id}`, payload).then(r => r.data),

    eliminar: (id) =>
        api.delete(`/disponibilidades/${id}`).then(r => r.data),
};

export default disponibilidadesService;