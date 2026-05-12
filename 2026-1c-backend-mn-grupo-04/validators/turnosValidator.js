import {
    EstadoTurnoNoDisponible,
    TurnoNoCancelableError,
    TurnoNotFoundError,
    TurnoSinDisponibilidadError,
    FechaHoraInvalidaError,
    TurnoNoDisponibleError,
    ParametrosInvalidosError,
    TurnoNoConfirmableError,
    TurnoNoCancelableTimeError,
    TurnoNoReservadoError,
    TurnosNotMatchingError,
} from "../errors/turnoErrors.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {TurnosRepository} from "../repositories/turnosRepository.js";

export class TurnosValidator {

    constructor({ turnosRepository = TurnosRepository.instance() } = {}) {
        this.turnosRepository = turnosRepository;
    }

    validarExistenciaTurno(turno) {
        if (turno == null) {
            throw new TurnoNotFoundError()
        }
    }

    validarIdTurnosEnviados(idParam, idBody) {
        if(idParam !== idBody) {
            throw new TurnosNotMatchingError()
        }
    }

    validarExistenciaEstadoTurno(estado){
        if (!Object.values(EstadoTurno).includes(estado)) throw new EstadoTurnoNoDisponible(estado)
    }

    validarConflictoTurnos(turnos, data) {
        const conflicto = turnos.find((t) =>
            t.medico.idMedico === data.medico.idMedico
            && t.fechaHora === data.fechaHora
            //&& t.hora === data.hora
        )

        if (conflicto) throw new TurnoSinDisponibilidadError()
    }

    validarFechaHora(fechaHora) {
        const fechaHoraLLegada = new Date(fechaHora);
        const fechaHoraHoy = new Date();

        if ((isNaN(fechaHoraLLegada.getTime())) || fechaHoraLLegada < fechaHoraHoy) {
            throw new FechaHoraInvalidaError(fechaHora)
        }
    }

    validarTurno(turno) {
        if (turno.medico == null || turno.paciente == null || turno.fechaHora == null || turno.sede == null || turno.practica == null || turno.costo < 0) {
            throw new ParametrosInvalidosError()
        }
    }

    validarTurnoCancelable(turno) {
        if(turno.estado !== EstadoTurno.RESERVADO && turno.estado !== EstadoTurno.CONFIRMADO) {
            throw new TurnoNoCancelableError(turno.estado)
        }
        const hoy = new Date();

        const fechaTurno = new Date(turno.fechaHora);

        if(fechaTurno.getTime() - hoy.getTime() < (1000 * 60 * 60)) {
            throw new TurnoNoCancelableTimeError()
        }
    }

    validarDisponibilidadTurno(estadoTurno) {
        if (estadoTurno !== EstadoTurno.DISPONIBLE) {
            throw new TurnoNoDisponibleError(estadoTurno)
        }
    }

    validarTurnoConfirmable(estadoTurno) {
        if(estadoTurno !== EstadoTurno.RESERVADO) {
            throw new TurnoNoConfirmableError(estadoTurno)
        }
    }

    validarTurnoRealizable(estadoTurno){
        if(estadoTurno !== EstadoTurno.CONFIRMADO){
            throw new TurnoNoReservadoError(estadoTurno)
        }
    }

    validarTipoServicio(especialidad, practica) {
        if (!especialidad && !practica || (especialidad && practica)) {
            throw new ParametrosInvalidosError("Debe proporcionar solo una especialidad o práctica")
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