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