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
    TurnoNoReservadoError, FiltrosInvalidosError,
} from "../errors/turnoErrors.js";
import {EstadoTurno} from "../enums/estadoTurno.js";
import {TurnosRepository} from "../repositories/turnosRepository.js";
import mongoose from "mongoose";

export class TurnosValidator {

    constructor({ turnosRepository = TurnosRepository.instance() } = {}) {
        this.turnosRepository = turnosRepository;
    }

    validarExistenciaTurno(idTurno) {
        return this.turnosRepository.obtenerTurnoPorId(idTurno).then(turno => {
          if(turno == null){
              throw new TurnoNotFoundError(idTurno);
          }
          return turno; // no c si hace falta devolver el turno
        });
    }

    validarExistenciaEstadoTurno(estado){
        if (!Object.values(EstadoTurno).includes(estado)) throw new EstadoTurnoNoDisponible(estado)
    }

    //validarConflictoTurnos(turnos, data) {
    //    const conflicto = turnos.find((t) =>
    //        t.medico.idMedico === data.medico.idMedico
    //        && t.fechaHora === data.fechaHora
    //        //&& t.hora === data.hora
    //    )
//
    //    if (conflicto) throw new TurnoSinDisponibilidadError()
    //}

     validarFiltrosTurnos(filtros) {
        const errores = [];

        const regexISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?$/;

        if (filtros.rangoFechaDesde) {
            if (!regexISO.test(filtros.rangoFechaDesde) || isNaN(Date.parse(filtros.rangoFechaDesde))) {
                errores.push("El campo 'rangoFechaDesde' debe ser una fecha válida en formato ISO 8601.");
            }
        }

        if (filtros.rangoFechaHasta) {
            if (!regexISO.test(filtros.rangoFechaHasta) || isNaN(Date.parse(filtros.rangoFechaHasta))) {
                errores.push("El campo 'rangoFechaHasta' debe ser una fecha válida en formato ISO 8601.");
            }
        }

        if (filtros.rangoFechaDesde && filtros.rangoFechaHasta && errores.length === 0) {
            if (new Date(filtros.rangoFechaDesde) > new Date(filtros.rangoFechaHasta)) {
                errores.push("La fecha 'rangoFechaDesde' no puede ser posterior a 'rangoFechaHasta'.");
            }
        }

        if (filtros.medicoId) {
            const esHexDe24 = /^[0-9a-fA-F]{24}$/.test(filtros.medicoId);
            if (!mongoose.Types.ObjectId.isValid(filtros.medicoId) || !esHexDe24) {
                errores.push("El 'medicoId' proporcionado no es un identificador válido.");
            }
        }

        const camposTexto = ['especialidad', 'practica', 'sede'];

        camposTexto.forEach(campo => {
            if (filtros[campo] !== undefined) {
                if (typeof filtros[campo] !== 'string' || filtros[campo].trim() === '') {
                    errores.push(`El campo '${campo}' no puede estar vacío si se incluye en la búsqueda.`);
                }
            }
        });

        if(errores.length > 0) {
            throw new FiltrosInvalidosError(errores);
        }
    };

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
            throw new TurnoNoReservadoError("El turno no esta DISPONIBLE")
        }
    }

    validarCamposReservaTurnos(data) {
        if(!data.turno){
            throw new TurnoNoReservadoError("Debe enviar los datos del turno a reservar")
        }
        if(!data.turno.paciente) {
            throw new TurnoNoReservadoError("Debe enviar los datos del paciente dentro del turno")
        }
        if(!data.turno.practica) {
            throw new TurnoNoReservadoError("Debe enviar los datos de la practica dentro del turno")
        }
    }

    validarCamposCancelacionTurnos(data) {
        if(!data.motivo) {
            throw new ParametrosInvalidosError("Debe enviar el motivo de cancelacion")
        }
        if(data.motivo.length < 10) {
            throw new ParametrosInvalidosError("Debe enviar un motivo de cancelacion más extenso y descriptivo")
        }
        if(data.estado !== EstadoTurno.CANCELADO) {
            throw new ParametrosInvalidosError("Debe enviar el estado CANCELADO para cancelar el turno")
        }
    }

    validarSolicitudTurnosDisponibles(solicitud){
        if(solicitud.estado !== EstadoTurno.DISPONIBLE){
            throw new ParametrosInvalidosError()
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