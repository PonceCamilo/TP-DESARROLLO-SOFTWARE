import { EstadoTurno } from "../enums/estadoTurno.js";
import { TurnoNoCancelableError, TurnoNotFoundError, TurnoSinDisponibilidadError } from "../errors/turnoErrors.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";

export class TurnosService{

    constructor({ turnosRepository = TurnosRepository.instance() } = {} ){
        this.turnosRepository = turnosRepository
    }

    async obtenerTurnos() {
        return this.turnosRepository.obtenerTurnos()
    }

    async obtenerTurnoPorId(idTurno) {
        const id = Number(idTurno)
        const turno = await this.turnosRepository.obtenerTurnoPorId(id)

        if (!turno) throw new TurnoNotFoundError(id)

        return turno
    };

    async crearTurno(data) {
        const turnos = await this.turnosRepository.obtenerTurnos()
        const conflicto = turnos.find((t) =>
            t.medico.idMedico === data.medico.idMedico
            && t.fecha === data.fecha
            && t.hora === data.hora
        )

        if (conflicto) {
            throw new TurnoSinDisponibilidadError()
        }

        return this.turnosRepository.crearTurno(data)
    }

    async cancelarTurno(idTurno) {
        const id = Number(idTurno)
        const turno = await this.turnosRepository.obtenerTurnoPorId(id)

        if (!turno) {
            throw new TurnoNotFoundError(id)
        }

        if (![EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO].includes(turno.estado)) {
            throw new TurnoNoCancelableError(turno.estado)
        }

        return this.turnosRepository.cancelarTurno(id)
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}
