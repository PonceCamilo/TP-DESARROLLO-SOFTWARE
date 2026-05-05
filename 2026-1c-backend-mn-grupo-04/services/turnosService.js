import { EstadoTurno } from "../enums/estadoTurno.js";
import {
    EstadoTurnoNoDisponible,
    TurnoNoCancelableError,
    TurnoNotFoundError,
    TurnoSinDisponibilidadError,
    TurnoTransicionInvalidaError
} from "../errors/turnoErrors.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";

const ORDEN_TRANSICION = [
    EstadoTurno.DISPONIBLE,
    EstadoTurno.RESERVADO,
    EstadoTurno.CONFIRMADO,
    EstadoTurno.REALIZADO
]

export class TurnosService{

    constructor({ turnosRepository = TurnosRepository.instance() } = {} ){
        this.turnosRepository = turnosRepository
    }

    obtenerTurnos() {
        return this.turnosRepository.obtenerTurnos()
    }

    obtenerTurnoPorId(idTurno) {
        const id = Number(idTurno)
        return this.turnosRepository.obtenerTurnoPorId(id).then(turno => {
            this.validarExistenciaTurno(turno)

            return turno
        })
    };

    crearTurno(data) {
        return this.turnosRepository.obtenerTurnos().then(turnos => {
            this.validarConflictoTurnos(turnos, data)

            return this.turnosRepository.crearTurno(data)
        })
    }

    modificarEstadoTurno(idTurno, estado) {
        const id = Number(idTurno)

        return this.turnosRepository.obtenerTurnoPorId(id).then(turno => {
            this.validarExistenciaTurno(turno, id)
            this.validarExistenciaEstadoTurno(estado)
            this.validarTransicionEstado(turno.estado, estado)

            return this.turnosRepository.modificarEstadoTurno(id, estado)
        })
    }

    validarExistenciaTurno(turno, idTurno){
        if (!turno) throw new TurnoNotFoundError(idTurno)
    }

    validarExistenciaEstadoTurno(estado){
        if (!Object.values(EstadoTurno).includes(estado)) throw new EstadoTurnoNoDisponible(estado)
    }

    validarTransicionEstado(estadoActual, estadoDestino) {
        const indiceActual = ORDEN_TRANSICION.indexOf(estadoActual)
        const estadoSiguiente = indiceActual >= 0 ? ORDEN_TRANSICION[indiceActual + 1] : undefined
        const esTransicionSecuencial = estadoSiguiente === estadoDestino
        const esCancelacionValida =
            estadoDestino === EstadoTurno.CANCELADO
            && [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO].includes(estadoActual)

        if (!esTransicionSecuencial && !esCancelacionValida) {
            if (estadoDestino === EstadoTurno.CANCELADO) {
                throw new TurnoNoCancelableError(estadoActual)
            }

            throw new TurnoTransicionInvalidaError(estadoActual, estadoDestino)
        }
    }

    validarConflictoTurnos(turnos, data) {
        const conflicto = turnos.find((t) =>
            t.medico.idMedico === data.medico.idMedico
            && t.fecha === data.fecha
            && t.hora === data.hora
        )

        if (conflicto) throw new TurnoSinDisponibilidadError()
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}
