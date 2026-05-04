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

export class TurnoSinDisponibilidadError extends TurnoError {
    constructor() {
        super(409, "El medico no tiene disponibilidad en esa fecha y hora.");
    }
}

