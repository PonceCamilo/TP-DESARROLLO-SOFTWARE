import {TurnosValidator} from "../validators/turnosValidator.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";
import {EstadoTurno} from "../enums/estadoTurno.js";

export class TurnosService{

    constructor({ turnosRepository = TurnosRepository.instance(),
                  turnosValidator = TurnosValidator.instance() }= {} ){
        this.turnosRepository = turnosRepository
        this.turnosValidator = turnosValidator
    }

    obtenerTurnos() {
        return this.turnosRepository.obtenerTurnos()
    }

    obtenerTurnoPorId(idTurno) {
        const id = Number(idTurno)
        return this.turnosRepository.obtenerTurnoPorId(id).then(turno => {
            this.turnosValidator.existenciaTurno(turno)

            return turno
        })
    };

    reservarTurno(data) {
        return this.turnosRepository.obtenerTurnos().then(turnos => {
            this.turnosValidator.conflictoTurnos(turnos, data)

            return this.turnosRepository.reservarTurno(data)
        })
    }

    modificarEstadoTurno(idTurno, cambioEstadoTurno) {
        const id = Number(idTurno)

        return this.turnosRepository.obtenerTurnoPorId(id).then(turno => {
            this.turnosValidator.existenciaTurno(turno, id)
            this.turnosValidator.existenciaEstadoTurno(cambioEstadoTurno.estado)
            if(cambioEstadoTurno.estado === EstadoTurno.CANCELADO){
                return this.cancelarTurno(turno, cambioEstadoTurno)
            }
            if(cambioEstadoTurno.estado === EstadoTurno.CONFIRMADO){
                return this.confirmarTurno(turno, cambioEstadoTurno)
            }
            //this.turnosValidator.transicionEstado(turno.estado, estado)

        })
    }

    cancelarTurno(turno, cambioEstadoTurno) {
        this.turnosValidator.turnoCancelable(turno)

        return this.turnosRepository.modificarEstadoTurno(turno.idTurno, EstadoTurno.CANCELADO, cambioEstadoTurno)
    }

    confirmarTurno(turno, cambioEstadoTurno) {
        this.turnosValidator.turnoConfirmable(turno)

        return this.turnosRepository.modificarEstadoTurno(turno.idTurno, EstadoTurno.CONFIRMADO, cambioEstadoTurno)
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}