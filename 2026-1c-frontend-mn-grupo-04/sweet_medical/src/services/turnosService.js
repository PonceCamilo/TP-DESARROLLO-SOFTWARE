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
      if (usuario?.tipoUsuario !== "PACIENTE") throw new Error("Para buscar turnos disponibles debe logearse como paciente");

      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 5);
      params.append('estado', 'DISPONIBLE');

      Object.keys(filtros).forEach(key => {
          if (filtros[key]) params.append(key, filtros[key]);
      });

      return api.get('/turnos', { params }).then(r => r.data);
  },

  /**
   * Obtener los turnos RESERVADOS del paciente logueado ("Mis Turnos")
   */
  obtenerMisTurnos: (page = 1, limit = 5) => {
      try {
          const usuario = obtenerUsuario();
          if (usuario?.tipoUsuario !== "PACIENTE") throw new Error("Debe logearse como paciente para ver sus turnos");

          const params = new URLSearchParams();
          params.append('page', page);
          params.append('limit', limit);
          params.append('estado', 'RESERVADO');
          params.append('paciente', usuario.idPerfil);

          return api.get('/turnos', { params })
              .then(r => r.data)
              .catch(error => {
                  console.error('Error obteniendo mis turnos:', error);
                  throw error;
              });
      } catch (error) {
          console.error('Error obteniendo mis turnos:', error);
          throw error;
      }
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
          api.patch(`/turnos/${turno.idTurno}`, {
              estado: 'RESERVADO',
              turno: turno
          })
      );

    return Promise.all(promesas)
        .then(resultados => resultados.map(res => res.data))
        .catch(error => {
          console.error('Error reservando múltiples turnos:', error);
          throw error;
        });
  },

    reprogramarTurno: (idActual, idNuevo) => {
        return api.patch(`/turnos/${idActual}`, { nuevoTurnoId: idNuevo })
            .then(response => response.data)
            .catch(error => {
                console.error(`Error reprogramando turno ${idActual}:`, error);
                throw error;
            });
    },

    /**
     * Cancelar un turno (paciente, sin motivo)
     */
    cancelarTurnoSinMotivo: (id) => {
        return api.patch(`/turnos/${id}`, { estado: 'CANCELADO' })
            .then(response => response.data)
            .catch(error => {
                console.error(`Error cancelando turno ${id}:`, error);
                throw error;
            });
    },

    /**
     * Obtener historial de turnos de un médico (REALIZADO + CANCELADO)
     */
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
            return todos.sort((a, b) => new Date(b.fechaHoraInicio) - new Date(a.fechaHoraInicio));
        });
    },

    obtenerTurnosDeMedico: (perfilId) => {
        return api.get('/turnos', {
            params: { medico: perfilId, limit: 100, page: 1 }
        })
            .then(response => response.data?.data ?? response.data ?? [])
            .catch(error => {
                console.error(`Error obteniendo turnos del médico ${perfilId}:`, error);
                throw error;
            });
    },

    obtenerTodosLosDisponiblesDeMedico: (perfilId, practicaId) => {
        return api.get('/turnos', {
            params: {
                medico: perfilId,
                estado: 'DISPONIBLE',
                practicaId: practicaId,
                limit: 50,
                page: 1,
            }
        })
            .then(response => {
                const hoy = new Date().toISOString().split('T')[0];
                const todos = response.data?.data ?? response.data ?? [];
                return todos.filter(t => {
                    const fechaTurno = new Date(t.fechaHoraInicio).toISOString().split('T')[0];
                    return fechaTurno >= hoy;
                });
            })
            .catch(error => {
                console.error(`Error obteniendo turnos disponibles del médico ${perfilId}:`, error);
                throw error;
            });
    },

    confirmarTurno: (id) => {
        return api.patch(`/turnos/${id}`, { estado: 'CONFIRMADO' })
            .then(response => response.data)
            .catch(error => {
                console.error(`Error confirmando turno ${id}:`, error);
                throw error;
            });
    },

    marcarRealizado: (id) => {
        return api.patch(`/turnos/${id}`, { estado: 'REALIZADO' })
            .then(response => response.data)
            .catch(error => {
                console.error(`Error marcando turno ${id} como realizado:`, error);
                throw error;
            });
    },

    cancelarTurnoConMotivo: (id, motivo) => {
        return api.patch(`/turnos/${id}`, { estado: 'CANCELADO', motivo: motivo })
            .then(response => response.data)
            .catch(error => {
                console.error(`Error cancelando turno ${id}:`, error);
                throw error;
            });
    },


    sugerirReprogramacion: (destinatario, fecha, hora) => {
        const mensaje = `El médico sugiere reprogramar tu turno para el ${fecha} a las ${hora} hs.`;
        return api.post('/notificaciones', { destinatario, mensaje })
            .then(response => response.data)
            .catch(error => {
                console.error('Error al sugerir reprogramación:', error);
                throw error;
            });
    },

};

export default turnosService;