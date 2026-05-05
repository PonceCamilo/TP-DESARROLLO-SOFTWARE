export class TurnoError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}

export class TurnoNotFoundError extends TurnoError {
    constructor(IdTurno) {
        super(404, `Turno con código ${IdTurno} no encontrado`);
    }
}

export class TurnoNoCancelableError extends TurnoError {
    constructor(estado) {
        super(409, `No se puede cancelar un turno en estado ${estado}`);
    }
}

export class TurnoTransicionInvalidaError extends TurnoError {
    constructor(estadoActual, estadoDestino) {
        super(409, `No se puede pasar de ${estadoActual} a ${estadoDestino}`);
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

export class EstadoRequeridoError extends TurnoError {
    constructor() {
        super(400, "El estado es requerido para modificar el turno")
    }
}

