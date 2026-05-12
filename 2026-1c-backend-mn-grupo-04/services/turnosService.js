import {TurnosValidator} from "../validators/turnosValidator.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Agenda} from "../models/agenda.js";
import {EstadoTurnoNoDisponible} from "../errors/turnoErrors.js";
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
            idTurno: turno.idTurno,
            medico: turno.medico,
            fechaHora: turno.fechaHora,
            sede: turno.sede,
            estado: turno.estado,
            historialEstados: turno.historialEstados,
            paciente: turno.paciente,
            costo: turno.costo
        }
    }

    obtenerTurnos() {
        return this.turnosRepository.obtenerTurnos().then(turnos => {
            return turnos.map(turno => this.toDTO(turno))
        })
    }

    obtenerTurnoPorId(idTurno) {
        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
            this.turnosValidator.validarExistenciaTurno(turno)

            return this.toDTO(turno)
        })
    }

    obtenerTurnosPorIdMedico(idMedico) {
        return this.turnosRepository.obtenerTurnosPorIdMedico(idMedico).then(turnos => {
            return turnos.map(turno => this.toDTO(turno))
        })
    }

    generarTurnosParaMedico(medico) {
        const nuevosTurnos = this.agenda.generarTurnosParaMedico(medico)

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

            return this.turnosRepository.crearNuevoTurno(data).then(turno => {
                return this.toDTO(turno)
            })
        })
    }

    reservarTurno(idTurno, paciente, costo){
        return this.turnosRepository.reservarTurno(idTurno, paciente, costo).then(turno => {
            this.turnosValidator.validarExistenciaTurno(turno)

            return this.toDTO(turno)
        })
    }

    modificarEstadoTurno(idTurno, cambioEstadoTurno) {
        const id = Number(idTurno)
        const { turno, estado } = cambioEstadoTurno

        this.turnosValidator.validarIdTurnosEnviados(id, turno.idTurno)

        return this.turnosRepository.obtenerTurnoPorId(id).then(turnoPersistido => {
            this.turnosValidator.validarExistenciaTurno(turnoPersistido)

            switch (estado) {
                case EstadoTurno.CANCELADO:
                    return this.cancelarTurno(turnoPersistido).then(turnoActualizado => this.toDTO(turnoActualizado))
                case EstadoTurno.CONFIRMADO:
                    return this.confirmarTurno(turnoPersistido).then(turnoActualizado => this.toDTO(turnoActualizado))
                case EstadoTurno.REALIZADO:
                    return this.realizarTurno(turnoPersistido).then(turnoActualizado => this.toDTO(turnoActualizado))
                default:
                    throw new EstadoTurnoNoDisponible(estado)
            }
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

    borrarTodo(){
        return this.turnosRepository.borrarTodo()
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}