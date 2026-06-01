export class TurnoError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;

        if(Error.captureStackTrace) {
            Error.captureStackTrace(this, TurnoError);
        }
    }
}

export class TurnoNotFoundError extends TurnoError {
    constructor(idTurno) {
        super(404, `Turno con código ${idTurno} no encontrado`);
    }
}

export class TurnoNoCancelableError extends TurnoError {
    constructor(estado) {
        super(409, `No se puede cancelar un turno en estado ${estado}`); // test de cancelar un turno reservado
    }
}

export class TurnoNoCancelableTimeError extends TurnoError {
    constructor() {
        super(409, `No se puede cancelar un turno con menos de 1 hora de anticipación`);
    }
}

export class TurnoNoConfirmableError extends TurnoError {
    constructor(estado) {
        super(409, `No se puede confirmar un turno en estado ${estado}`);
    }
}

export class TurnoSinDisponibilidadError extends TurnoError {
    constructor() {
        super(409, "El medico no tiene disponibilidad en esa fecha y hora.");
    }
}

export class EstadoTurnoNoDisponible extends TurnoError {
    constructor(_estado) {
        super(404, "no existe un estado con ese nombre")
    }
}

export class FechaHoraInvalidaError extends TurnoError {
    constructor(fechaHora){
        super(409, "no es posible crear un turno en la fecha " + fechaHora);
    }
}

export class TurnoNoDisponibleError extends TurnoError {
    constructor(estado){
        super(409, "no es posible reservar un turno con el estado " + estado);
    }
}

export class TurnoNoReservadoError extends TurnoError {
    constructor(estado){
        super(409, 'no es posible realizar un turno con el estado ' + estado);
    }
}

export class ParametrosInvalidosError extends TurnoError {
    constructor(message = "Hay parametros invalidos") {
        super(422, message);
    }
}

export class FiltrosInvalidosError extends TurnoError {
    constructor(errores) {
        super(422, errores.join(' | '));
    }
}
