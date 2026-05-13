import {TurnosValidator} from "../validators/turnosValidator.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {Agenda} from "../models/agenda.js";
import {NivelDeCobertura} from "../enums/nivelDeCobertura.js";
import {PacientesService} from "./pacientesService.js";
import {ParametrosInvalidosError} from "../errors/turnoErrors.js";

export class TurnosService{

    constructor({ turnosRepository = TurnosRepository.instance(),
                    turnosValidator = TurnosValidator.instance(),
                    agenda = Agenda.instance(),
                pacientesService = PacientesService.instance()} = {}) {
        this.turnosRepository = turnosRepository
        this.turnosValidator = turnosValidator
        this.agenda = agenda
        this.pacientesService = pacientesService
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

    obtenerTurnos(filtros) {
        return this.turnosRepository.obtenerTurnos(filtros).then(turnos => {
            return turnos.map(turno => this.toDTO(turno))
        })
    }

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
