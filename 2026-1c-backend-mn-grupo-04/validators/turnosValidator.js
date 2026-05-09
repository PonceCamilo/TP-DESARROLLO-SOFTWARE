import {
    EstadoTurnoNoDisponible,
    TurnoNoCancelableError,
    TurnoNotFoundError,
    TurnoTransicionInvalidaError,
    TurnoSinDisponibilidadError,
    FechaHoraInvalidaError,
    TurnoNoDisponibleError,
    ParametrosInvalidosError,
    TurnoNoCancelableTimeError,
    TurnoNoConfirmableError
} from "../errors/turnoErrors.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {TurnosRepository} from "../repositories/turnosRepository.js";

const ORDEN_TRANSICION = [
    EstadoTurno.DISPONIBLE,
    EstadoTurno.RESERVADO,
    EstadoTurno.CONFIRMADO,
    EstadoTurno.REALIZADO
]

export class TurnosValidator {

    constructor({ turnosRepository = TurnosRepository.instance() } = {}) {
        this.turnosRepository = turnosRepository;
    }

    existenciaTurno(turno, idTurno){
        if (!turno) throw new TurnoNotFoundError(idTurno)
    }

    existenciaEstadoTurno(estado){
        if (!Object.values(EstadoTurno).includes(estado)) throw new EstadoTurnoNoDisponible(estado)
    }

    // transicionEstado(estadoActual, estadoDestino) {
    //     const indiceActual = ORDEN_TRANSICION.indexOf(estadoActual)
    //     const estadoSiguiente = indiceActual >= 0 ? ORDEN_TRANSICION[indiceActual + 1] : undefined
    //     const esTransicionSecuencial = estadoSiguiente === estadoDestino
    //     const esCancelacionValida =
    //         estadoDestino === EstadoTurno.CANCELADO
    //         && [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO].includes(estadoActual)
    //
    //     if (!esTransicionSecuencial && !esCancelacionValida) {
    //         if (estadoDestino === EstadoTurno.CANCELADO) {
    //             throw new TurnoNoCancelableError(estadoActual)
    //         }
    //
    //         throw new TurnoTransicionInvalidaError(estadoActual, estadoDestino)
    //     }
    // }
    conflictoTurnos(turnos, data) {
        const conflicto = turnos.find((t) =>
            t.medico.idMedico === data.medico.idMedico
            && t.fechaHora === data.fechaHora
            //&& t.hora === data.hora
        )

        if (conflicto) throw new TurnoSinDisponibilidadError()
    }

    validarFechaHora(fechaHora) {
        const fechaHoraHoy = new Date();

        if (fechaHora < fechaHoraHoy) {
            throw new FechaHoraInvalidaError(fechaHora)
        }
    }

    validarDisponibilidadTurno(estado) {
        if (estado !== EstadoTurno.DISPONIBLE) {
            throw new TurnoNoDisponibleError(estado)
        }
    }

    validarTurno(turno) {
        if (turno.medico == null || turno.paciente == null || turno.fechaHora == null || turno.sede == null || turno.practica == null || turno.costo <= 0 ) {
            throw new ParametrosInvalidosError()
        }

    }

    turnoCancelable(turno) {
        if(turno.estado !== EstadoTurno.RESERVADO && turno.estado !== EstadoTurno.CONFIRMADO && turno.estado !== EstadoTurno.REALIZADO) {
            throw new TurnoNoCancelableError(turno.estado)
        }
        const hoy = new Date();

        const fechaTurno = new Date(turno.fechaHora);

        if(fechaTurno.getTime() - hoy.getTime() < (1000 * 60 * 60)) {
            throw new TurnoNoCancelableTimeError()
        }
    }

    turnoConfirmable(turno) {
        if(turno.estado != EstadoTurno.CONFIRMADO) {
            throw new TurnoNoConfirmableError(turno.estado)
        }
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}

/*const fechaInicio = new Date("2026-05-01T00:00:00");
const fechaFin = new Date("2026-05-07T00:00:00");

// Opción A: Resta directa
const diferenciaMs = fechaFin - fechaInicio;

// Opción B: Usando getTime() (Recomendado)
const diferenciaMs = fechaFin.getTime() - fechaInicio.getTime();

console.log(diferenciaMs); // Devuelve: 518400000 (milisegundos)*/