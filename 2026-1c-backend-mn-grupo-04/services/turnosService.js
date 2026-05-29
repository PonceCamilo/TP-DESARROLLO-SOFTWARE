import {TurnosValidator} from "../validators/turnosValidator.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";
import { NotificacionesService} from "./notificacionesService.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Agenda} from "../models/agenda.js";
import {NivelDeCobertura} from "../enums/nivelDeCobertura.js";
import {PacientesService} from "./pacientesService.js";
import {ParametrosInvalidosError} from "../errors/turnoErrors.js";
import {UsuarioSinPermisosError} from "../errors/usuariosErrors.js";


export class TurnosService{

    constructor({ turnosRepository = TurnosRepository.instance(),
                    turnosValidator = TurnosValidator.instance(),
                    agenda = Agenda.instance(),
                pacientesService = PacientesService.instance(),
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
            fechaHora: turno.fechaHora,
            estado: turno.estado,
            paciente: turno.paciente,
            costo: turno.costo,
            historialEstados: turno.historialEstados,
            sede: turno.sede
        }
    }


    obtenerTurnos(filtros, page = 1, limit = 5) {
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


/*
    obtenerTurnos(filtros) {

        return this.turnosRepository.obtenerTurnos(filtros).then(turnos => {
            return turnos.map(turno => this.toDTO(turno))
        })
    }*/

    obtenerTurnosDisponibles(filtros) {
        const { idPaciente, ...query } = filtros

        return this.pacientesService.obtenerPlanDePaciente(idPaciente).then((plan) => {
            return this.turnosRepository.obtenerTurnos(query).then(turnos => {
                const turnosConPrecio = this.turnosConPrecioSegunPlanPaciente(plan, turnos)
                return turnosConPrecio.map(turno => this.toDTO(turno))
            })
        })

    }

    generarTurnos(disponibilidad) {
        if(!disponibilidad) {
            throw new Error('fallo aca')
        }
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
        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            if (!turno) throw new ParametrosInvalidosError();

            const nuevoEstado = data.estado;

            switch (nuevoEstado) {
                case EstadoTurno.CANCELADO:
                    this.turnosValidator.validarTurnoCancelable(turno);
                    return this.cancelarTurno()
                    break;
                case EstadoTurno.CONFIRMADO:
                    this.turnosValidator.validarTurnoConfirmable(turno.estado);
                    break;
                case EstadoTurno.REALIZADO:
                    this.turnosValidator.validarTurnoRealizable(turno.estado);
                    if (usuario.tipoUsuario === 'PACIENTE') throw new UsuarioSinPermisosError();
                    break;
                case EstadoTurno.RESERVADO:
                    this.turnosValidator.validarDisponibilidadTurno(turno.estado);
                    break;
                default:
                    throw new ParametrosInvalidosError();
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
                    }*/
                return this.toDTO(turnoGuardado);
            });


}

    reservarTurno(turno, data, usuario) {

        this.turnosValidator.validarDisponibilidadTurno(turno.estado)
        const mensajeMedico = this.notificacionesService.generarMensajeReservaMedico(turno)
        const mensajePaciente = this.notificacionesService.generarMensajeReservaPaciente(turno)

        return this.notificacionesService.crearNotificacion("Sistema",turno.medico.usuario,  mensajeMedico)
            .then(() => { return this.notificacionesService.crearNotificacion("Sistema",usuario.nombreUsuario,  mensajePaciente)
            }).then(() => { return this.turnosRepository.guardarTurno(data)}).then(turnoGuardado =>
            { return this.toDTO(turnoGuardado) })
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

        this.turnosValidator.validarTurnoCancelable(turno)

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


    turnosConPrecioSegunPlanPaciente(plan, turnos) {

        return turnos.map(turno => {
            const cobertura = turno.plan.obtenerCoberturaSegunServicio(turno.practica)

            turno.costo = cobertura.calcularPrecio()

            return turno
        })
    }




    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}
