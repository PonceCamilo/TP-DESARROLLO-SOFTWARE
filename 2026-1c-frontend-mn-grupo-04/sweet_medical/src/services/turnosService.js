import api from '../utils/api';
import { obtenerUsuario } from './sessionService'


/**
 * Servicio centralizado para todas las llamadas a la API de turnos
 */
const turnosService = {
  /**
   * Obtener turnos disponibles con filtros opcionales
   */

  obtenerTurnosDisponibles: (filtros = {}, page = 1) => {
    const usuario = obtenerUsuario();
    if(!usuario || usuario.tipoUsuario !== "PACIENTE") throw new Error("Para buscar turnos disponibles debe logearse como paciente")
    const params = new URLSearchParams();
    params.append('page', page);  // ← dinámico
    params.append('limit', 5);
    params.append('estado', 'DISPONIBLE');
    params.append('pacienteId', usuario._id);

    Object.keys(filtros).forEach(key => {
      if (filtros[key]) {
        params.append(key, filtros[key]);
      }
    });

    return api.get('/turnos', { params })
      .then(response => response.data)
      .catch(error => {
        console.error('Error obteniendo turnos disponibles:', error);
        throw error;
      });
  },

  /**
   * Obtener un turno por su ID
   */
  obtenerTurnoPorId: (id) => {
    return api.get(`/turnos/${id}`)
      .then(response => response.data)
      .catch(error => {
        console.error(`Error obteniendo turno ${id}:`, error);
        throw error;
      });
  },

  /**
   * Reservar un turno para un paciente
   */
  reservarTurno: (id, pacienteData) => {
    return api.patch(`/turnos/${id}`, {
      estado: 'RESERVADO',
      ...pacienteData
    })
      .then(response => response.data)
      .catch(error => {
        console.error(`Error reservando turno ${id}:`, error);
        throw error;
      });
  },

  /**
   * Reservar múltiples turnos
   */

  reservarMultiples: (turnos) => {
    const promesas = turnos.map(turno =>
      api.patch(`/turnos/${turno.idTurno}`, { estado: 'RESERVADO', turno: turno})
    );

    return Promise.all(promesas)
      .then(resultados => resultados.map(res => res.data))
      .catch(error => {
        console.error('Error reservando múltiples turnos:', error);
        throw error;
      });
  },

  /**
   * Cancelar un turno
   */
  cancelarTurno: (id) => {
    return api.patch(`/turnos/${id}`, { estado: 'CANCELADO' })
      .then(response => response.data)
      .catch(error => {
        console.error(`Error cancelando turno ${id}:`, error);
        throw error;
      });
  },

  obtenerHistorialMedico: (medicoId) => {
    const params = (estado) => {
      const p = new URLSearchParams();
      p.append('medico', medicoId);
      p.append('estado', estado);
      p.append('page', 1);
      p.append('limit', 200);
      return p;
    };

    return Promise.all([
      api.get('/turnos', { params: params('REALIZADO') }),
      api.get('/turnos', { params: params('CANCELADO') }),
    ]).then(([realizados, cancelados]) => {
      const todos = [
        ...(realizados.data?.data ?? []),
        ...(cancelados.data?.data ?? []),
      ];
      return todos.sort(
          (a, b) => new Date(b.fechaHoraInicio) - new Date(a.fechaHoraInicio)
      );
    });
  }
};

export default turnosService;



