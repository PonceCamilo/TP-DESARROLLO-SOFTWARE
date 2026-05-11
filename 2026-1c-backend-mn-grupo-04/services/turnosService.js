import {TurnosValidator} from "../validators/turnosValidator.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Agenda} from "../models/agenda.js";

export class TurnosService{

    constructor({ turnosRepository = TurnosRepository.instance(),
                    turnosValidator = TurnosValidator.instance(),
                    agenda = Agenda.instance() } = {}) {
        this.turnosRepository = turnosRepository
        this.turnosValidator = turnosValidator
        this.agenda = agenda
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

    obtenerTurnos() {
        return this.turnosRepository.obtenerTurnos().then(turnos => {
            return turnos.map(turno => this.toDTO(turno))
        })
    }

    obtenerTurnoPorId(idTurno) {
        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            return this.toDTO(turno)
        })
    }

    generarTurnosParaMedico(servicio, medico) {
        return this.agenda.generarTurnosParaMedico(servicio, medico)
    }

    crearNuevoTurno(data) {
        return this.turnosRepository.obtenerTurnos({}).then(turnos => {
            this.turnosValidator.validarConflictoTurnos(turnos, data)

            return this.turnosRepository.crearNuevoTurno(data).then(turno => {
                return this.toDTO(turno)
            })
        })
    }

    reservarTurno(idTurno, paciente, costo){
        return this.modificarEstadoTurno(idTurno, {paciente, costo, estado: EstadoTurno.RESERVADO})
    }

    modificarEstadoTurno(idTurno, data) {
        //const id = Number(idTurno)

        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            data.historialEstados = [...turno.historialEstados, data.estado]
        //
        //     switch(cambioEstadoTurno){
        //         case EstadoTurno.CANCELADO:
        //             return this.cancelarTurno(turno)
        //         case EstadoTurno.CONFIRMADO:
        //             return this.confirmarTurno(turno)
        //         case EstadoTurno.REALIZADO:
        //             return this.realizarTurno(turno)
        //     }
        // })
            return this.turnosRepository.crearNuevoTurno({idTurno, ...data}).then(turno => {
                return this.toDTO(turno)
            })
        })
    }

    cancelarTurno(turno){
        this.turnosValidator.validarTurnoCancelable(turno)

        return this.turnosRepository.modificarEstadoTurno(turno.idTurno, EstadoTurno.CANCELADO)
    }

    confirmarTurno(turno){
        this.turnosValidator.validarTurnoConfirmable(turno.estado)

        return this.turnosRepository.modificarEstadoTurno(turno.idTurno, EstadoTurno.CONFIRMADO)
    }

    realizarTurno(turno){
        this.turnosValidator.validarTurnoRealizable(turno.estado)

        return this.turnosRepository.modificarEstadoTurno(turno.idTurno, EstadoTurno.REALIZADO)
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}