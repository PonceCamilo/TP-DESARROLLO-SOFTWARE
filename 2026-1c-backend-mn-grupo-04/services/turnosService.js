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
        const nuevosTurnos = this.agenda.generarTurnosParaMedico(servicio, medico)

        const promesasNuevosTurnos = nuevosTurnos.map(turno => {
            return this.turnosRepository.guardarTurno(turno)
        })

        return Promise.all(promesasNuevosTurnos).then(turnos => {
            return turnos.map(turno => this.toDTO(turno))
        })
    }

    crearNuevoTurno(data) {
        return this.turnosRepository.obtenerTurnos({}).then(turnos => {
            this.turnosValidator.validarConflictoTurnos(turnos, data)

            return this.turnosRepository.guardarTurno(data).then(turno => {
                return this.toDTO(turno)
            })
        })
    }

    reservarTurno(turno,data){
        this.turnosValidator.validarDisponibilidadTurno(turno.estado)

        return this.turnosRepository.guardarTurno(data).then(turno => {
            return this.toDTO(turno)
        })
    }

    modificarEstadoTurno(idTurno, data) {

        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            data.historialEstados = [...turno.historialEstados, data.estado]
            switch(data.estado){
                case EstadoTurno.CANCELADO:
                    return this.cancelarTurno(turno, data)
                case EstadoTurno.CONFIRMADO:
                    return this.confirmarTurno(turno, data)
                case EstadoTurno.REALIZADO:
                    return this.realizarTurno(turno, data)
                case EstadoTurno.RESERVADO:
                    return this.reservarTurno(turno, data)
            }

        })

    }

    cancelarTurno(turno, data){
        this.turnosValidator.validarTurnoCancelable(turno)

        return this.turnosRepository.guardarTurno(data).then(turno => {
            return this.toDTO(turno)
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


    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}