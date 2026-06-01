import {TurnosValidator} from "../validators/turnosValidator.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";
import { NotificacionesService} from "./notificacionesService.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Agenda} from "../models/agenda.js";
import {PacientesService} from "./pacientesService.js";
import {ParametrosInvalidosError} from "../errors/turnoErrors.js";
import {UsuarioSinPermisosError} from "../errors/usuariosErrors.js";
import { PacienteModel } from "../schemas/pacienteSchema.js";
import { PracticaModel } from "../schemas/practicaSchema.js";
import { PlanModel } from "../schemas/planSchema.js";
import { ObraSocialModel } from "../schemas/obraSocialSchema.js";
import {MedicosService} from "./medicosService.js";

export class TurnosService{

    constructor({ turnosRepository = TurnosRepository.instance(),
                    turnosValidator = TurnosValidator.instance(),
                    agenda = Agenda.instance(),
                pacientesService = PacientesService.instance(),
                medicosService = MedicosService.instance(),
                notificacionesService = NotificacionesService.instance() } = {}) {
        this.turnosRepository = turnosRepository
        this.turnosValidator = turnosValidator
        this.agenda = agenda
        this.pacientesService = pacientesService
        this.notificacionesService = notificacionesService
    }

    toDTO(turno) {
        return {
            idTurno: turno._id,
            medico: turno.medico,
            fechaHoraInicio: turno.fechaHoraInicio,
            fechaHoraFin: turno.fechaHoraFin,
            estado: turno.estado,
            paciente: turno.paciente,
            especialidad: turno.especialidad,
            practica: turno.practica,
            costo: turno.costo,
            historialEstados: turno.historialEstados,
            sede: turno.sede
        }
    }


    obtenerTurnos(filtros, page = 1, limit = 5, pacienteId) {
       if(pacienteId && (filtros.estado === "DISPONIBLE") && filtros.practica) {

           const { practica, ...restoFiltros } = filtros;
           restoFiltros['medico.practicas.nombre'] = practica

           return this.pacientesService.obtenerPacientePorId(pacienteId).then(paciente => {
                   return this.turnosRepository.obtenerTurnos(restoFiltros, page, limit).then(({ data, total, page, totalPages }) => ({
                       data: this.turnosConPrecioSegunPlanPaciente(paciente.plan, data, practica).map(turno => this.toDTO(turno)),
                       total,
                       page,
                       totalPages
                   }));
           });
       }

        return this.turnosRepository.obtenerTurnos(filtros, page, limit).then(({ data, total, page, totalPages }) => ({
            data: data.map(turno => this.toDTO(turno)),
            total,
            page,
            totalPages
        }));
    }

    obtenerTurnoPorId(idTurno) {
        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            // Si el validador ya pasó, sabemos que el turno existe, así que lo mapeamos a DTO
            return this.toDTO(turno);
        });
    }

    generarTurnos(disponibilidad) {
        return this.agenda.generarTurnosSegun(disponibilidad).then(turnos => {
            const promesasNuevosTurnos = turnos.map(turno => {
                return this.turnosRepository.guardarTurno(turno)
            })
            return Promise.all(promesasNuevosTurnos).then(turnos => {
                return turnos.map(turno => this.toDTO(turno))
            })
        })
    }

    crearNuevoTurno(data) {
        return this.turnosRepository.obtenerTurnos({}).then(turnos => {
            //this.turnosValidator.validarConflictoTurnos(turnos, data)

            return this.turnosRepository.guardarTurno(data).then(turno => {
                return this.toDTO(turno)
            })
        })
    }

    modificarEstadoTurno(idTurno, data, usuario) {
        // Acá sí existe this.turnosRepository y va a funcionar perfecto
        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            if (!turno) throw new ParametrosInvalidosError("Turno no encontrado");

            const nuevoEstado = data.estado;

            // 1. Validaciones
            switch (nuevoEstado) {
                case EstadoTurno.CANCELADO:
                    this.turnosValidator.validarTurnoCancelable(turno);
                    break;
                case EstadoTurno.CONFIRMADO:
                    this.turnosValidator.validarTurnoConfirmable(turno.estado);
                    break;
                case EstadoTurno.REALIZADO:
                    this.turnosValidator.validarTurnoRealizable(turno.estado);
                    if (usuario && usuario.tipoUsuario === 'PACIENTE') throw new UsuarioSinPermisosError();
                    break;
                case EstadoTurno.RESERVADO:
                    this.turnosValidator.validarDisponibilidadTurno(turno.estado);
                    break;
                default:
                    throw new ParametrosInvalidosError("Estado no válido");
            }

            // 2. Armamos un "PARCHE" solo con los campos que cambian
            const camposAActualizar = {
                estado: nuevoEstado,
                historialEstados: [ ...(turno.historialEstados || []), nuevoEstado ]
            };

            // 3. Inyectamos los datos de reserva si aplica
            if (nuevoEstado === EstadoTurno.RESERVADO) {
                camposAActualizar.paciente = data.paciente;
                camposAActualizar.costo = data.costo;
            }

            // 4. Guardamos pasándole el ID original y únicamente los campos nuevos
            return this.turnosRepository.guardarTurno({ _id: turno._id, ...camposAActualizar })
                .then(turnoGuardado => {
                    return this.toDTO(turnoGuardado);
                });
        });
    }
            /*return this.turnosRepository.guardarTurno(turno).then(turnoGuardado => {
                let notificacionPromise = Promise.resolve();

                if (nuevoEstado === EstadoTurno.CANCELADO) {
                    const motivo = data.motivo || "Sin motivo especificado";
                    const mensajeCancelado = this.notificacionesService.generarMensajeCancelado(turnoGuardado, motivo);
                    const destinatario = (usuario.tipoUsuario === 'MEDICO') ? turnoGuardado.paciente?.usuario : turnoGuardado.medico?.usuario;

                    if (destinatario) {
                        notificacionPromise = this.notificacionesService.crearNotificacion("Sistema", destinatario, mensajeCancelado);
                    }
                } else if (nuevoEstado === EstadoTurno.RESERVADO) {
                    const mensajeMedico = this.notificacionesService.generarMensajeReservaMedico(turnoGuardado);
                    const mensajePaciente = this.notificacionesService.generarMensajeReservaPaciente(turnoGuardado);

                    notificacionPromise = this.notificacionesService.crearNotificacion("Sistema", turnoGuardado.medico?.usuario, mensajeMedico)
                        .then(() => this.notificacionesService.crearNotificacion("Sistema", usuario.nombreUsuario, mensajePaciente));
                } else if (usuario.tipoUsuario === 'MEDICO' && nuevoEstado !== EstadoTurno.REALIZADO) {
                    const mensajeCambio = this.notificacionesService.generarMensajeCambioTurno({ estado: nuevoEstado });
                    if (turnoGuardado.paciente?.usuario) {
                        notificacionPromise = this.notificacionesService.crearNotificacion(usuario.nombreUsuario, turnoGuardado.paciente.usuario, mensajeCambio);
                    }
                }
                return  notificacionPromise.then(() => {
                    const turnoActualizado = turnoGuardado.toObject ? turnoGuardado.toObject() : { ...turnoGuardado };

                    turnoActualizado.estado = nuevoEstado;
                    turnoActualizado.historialEstados = [ ...(turnoActualizado.historialEstados || []), nuevoEstado ];

                    const datosReserva = data.turno || data;
                    if (nuevoEstado === EstadoTurno.RESERVADO) {
                        turnoActualizado.paciente = datosReserva.paciente || turnoActualizado.paciente;
                        turnoActualizado.costo = datosReserva.costo || turnoActualizado.costo;
                    }
                return this.toDTO(turnoGuardado);
           */

    reservarTurno(turno, data, usuario) {

        /*this.turnosValidator.validarDisponibilidadTurno(turno.estado)
        const mensajeMedico = this.notificacionesService.generarMensajeReservaMedico(turno)
        const mensajePaciente = this.notificacionesService.generarMensajeReservaPaciente(turno)*/

        return this.turnosRepository.guardarTurno(data).then(turnoGuardado => {
             return this.toDTO(turnoGuardado) })
    }
/*
    modificarEstadoTurno(idTurno, data, usuario) {


        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            data.historialEstados = [...turno.historialEstados, data.estado]

            let notificacionPromise = Promise.resolve()

            if(usuario.tipoUsuario === 'MEDICO' && data.estado !== EstadoTurno.REALIZADO && data.estado !== EstadoTurno.CANCELADO) {
                const mensaje = this.notificacionesService.generarMensajeCambioTurno(data)
                notificacionPromise = this.notificacionesService.crearNotificacion(
                    usuario.nombreUsuario,
                    turno.paciente.usuario,
                    mensaje
                )
            }

            return notificacionPromise.then(() => {
                switch(data.estado){
                    case EstadoTurno.CANCELADO:
                        return this.cancelarTurno(turno, data, usuario)
                    case EstadoTurno.CONFIRMADO:
                        return this.confirmarTurno(turno, data)
                    case EstadoTurno.REALIZADO:
                        if(usuario.tipoUsuario === "PACIENTE") throw new UsuarioSinPermisosError
                        return this.realizarTurno(turno, data)
                    case EstadoTurno.RESERVADO:
                        return this.reservarTurno(turno, data, usuario)
                }
            })
        })
    }
*/
    cancelarTurno(turno, data, usuario) {

       // this.turnosValidator.validarTurnoCancelable(turno)

        const { motivo, ...dataCambioEstado } = data
        const mensaje = this.notificacionesService.generarMensajeCancelado(turno, motivo)

        let destinatario

        if (usuario.tipoUsuario === "MEDICO") {
            destinatario = turno.paciente.usuario
        } else {
            destinatario = turno.medico.usuario
        }

        return this.notificacionesService.crearNotificacion("Sistema",destinatario, mensaje)
            .then(() => {
                return this.turnosRepository.guardarTurno(dataCambioEstado)
            }).then(turnoGuardado => {
                return this.toDTO(turnoGuardado)
            })
    }

    confirmarTurno(turno, data){
        this.turnosValidator.validarTurnoConfirmable(turno.estado)

        return this.turnosRepository.guardarTurno(data).then(turno => {
            return this.toDTO(turno)
        })
    }

    realizarTurno(turno, data){
        this.turnosValidator.validarTurnoRealizable(turno.estado)

        return this.turnosRepository.guardarTurno(data).then(turno => {
            return this.toDTO(turno)
        })
    }

    notificarCambioEstadoTurno(turno, data, nuevoEstado){
        let notificacionPromise = Promise.resolve();

        if (nuevoEstado === EstadoTurno.CANCELADO) {
            const motivo = data.motivo || "Sin motivo especificado";
            const mensajeCancelado = this.notificacionesService.generarMensajeCancelado(turnoGuardado, motivo);
            const destinatario = (usuario.tipoUsuario === 'MEDICO') ? turnoGuardado.paciente?.usuario : turnoGuardado.medico?.usuario;

            if (destinatario) {
                notificacionPromise = this.notificacionesService.crearNotificacion("Sistema", destinatario, mensajeCancelado);
            }
        } else if (nuevoEstado === EstadoTurno.RESERVADO) {
            const mensajeMedico = this.notificacionesService.generarMensajeReservaMedico(turnoGuardado);
            const mensajePaciente = this.notificacionesService.generarMensajeReservaPaciente(turnoGuardado);

            notificacionPromise = this.notificacionesService.crearNotificacion("Sistema", turnoGuardado.medico?.usuario, mensajeMedico)
                .then(() => this.notificacionesService.crearNotificacion("Sistema", usuario.nombreUsuario, mensajePaciente));
        } else if (usuario.tipoUsuario === 'MEDICO' && nuevoEstado !== EstadoTurno.REALIZADO) {
            const mensajeCambio = this.notificacionesService.generarMensajeCambioTurno({ estado: nuevoEstado });
            if (turnoGuardado.paciente?.usuario) {
                notificacionPromise = this.notificacionesService.crearNotificacion(usuario.nombreUsuario, turnoGuardado.paciente.usuario, mensajeCambio);
            }
        }
    }


    turnosConPrecioSegunPlanPaciente(plan, turnos, nombrePractica) {

        return turnos.map(turno => {
            const practicaEspecifica = medico.practicas.filter(p => nombrePractica === p.nombre)

            const cobertura = turno.plan.obtenerCoberturaSegunServicio(practicaEspecifica)

            turno.costo = cobertura.calcularPrecio()

            return turno
        })
    }

    //devuelve un arreglo de promesas
    eliminarTurnosDisponibilidadModificada(idDisponibilidad) {
        const hoy = new Date()
        const fechaLimite = new Date('2100-12-31')

        return this.obtenerTurnos({rangoFechaHasta: fechaLimite, rangoFechaDesde: hoy,
            disponibilidad: idDisponibilidad}, 1, 0).then(({data}) => {
                return data.map(turno => this.turnosRepository.eliminarTurnoPorId(turno.idTurno))
        })
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}
