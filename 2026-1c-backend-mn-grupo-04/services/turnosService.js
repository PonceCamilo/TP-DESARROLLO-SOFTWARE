import {TurnosValidator} from "../validators/turnosValidator.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";
import { NotificacionesService} from "./notificacionesService.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Agenda} from "../models/agenda.js";
import {NivelDeCobertura} from "../enums/nivelDeCobertura.js";
import {PacientesService} from "./pacientesService.js";
import {ParametrosInvalidosError, TurnoNotFoundError} from "../errors/turnoErrors.js";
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
        return this.turnosRepository.obtenerTurnos({}).then(resultado/*turnos*/ => {

            const arrayDeTurnos = resultado.data ? resultado.data : resultado;

            this.turnosValidator.validarConflictoTurnos(arrayDeTurnos/*turnos*/, data)

            return this.turnosRepository.guardarTurno(data).then(turno => {
                return this.toDTO(turno)
            })
        })
    }

    reservarTurno(turno, data, usuario) {

        this.turnosValidator.validarDisponibilidadTurno(turno.estado)
        const mensajeMedico = this.notificacionesService.generarMensajeReservaMedico(turno)
        const mensajePaciente = this.notificacionesService.generarMensajeReservaPaciente(turno)

        return this.notificacionesService.crearNotificacion(turno.medico.usuario, "Sistema", mensajeMedico)
            .then(() => { return this.notificacionesService.crearNotificacion(usuario.nombreUsuario, "Sistema", mensajePaciente)
            }).then(() => { return this.turnosRepository.guardarTurno(data)}).then(turnoGuardado =>
            { return this.toDTO(turnoGuardado) })
    }

    modificarEstadoTurno(idTurno, data, usuario) {


        if(usuario.tipoUsuario === 'MEDICO' && data.estado !== EstadoTurno.REALIZADO && data.estado !== EstadoTurno.CANCELADO) {
            const mensaje = this.notificacionesService.generarMensajeCambioTurno(data)
            return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
                return this.notificacionesService.crearNotificacion(
                        usuario.nombreUsuario,
                        turno.paciente.usuario,
                        mensaje)
                })
        }



        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            data.historialEstados = [...turno.historialEstados, data.estado]
            switch(data.estado){
                case EstadoTurno.CANCELADO:
                    return this.cancelarTurno(turno, data, usuario)
                case EstadoTurno.CONFIRMADO:
                    return this.confirmarTurno(turno, data)
                case EstadoTurno.REALIZADO:
                    if(usuario.tipoUsuario === "PACIENTE"){throw new UsuarioSinPermisosError}
                    return this.realizarTurno(turno, data)
                case EstadoTurno.RESERVADO:
                    return this.reservarTurno(turno, data,usuario)
            }
        })
    }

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

        return this.notificacionesService.crearNotificacion(destinatario, "Sistema",mensaje)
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


    turnosConPrecioSegunPlanPaciente(plan, turnos) {

        return turnos.map(turno => {
            const cobertura = turno.plan.obtenerCoberturaSegunServicio(turno.practica)

            turno.costo = cobertura.calcularPrecio()

            return turno
        })
    }

    obtenerTurnoPorId(idTurno) {
        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            if (!turno) {
                throw new TurnoNotFoundError();
            }
            return this.toDTO(turno);
        });
    }


    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}
