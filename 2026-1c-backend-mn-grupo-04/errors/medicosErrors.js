export class MedicoError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}

export class MedicoNotFoundError extends MedicoError {
    constructor(id) {
        super(404, `Medico con id ${id} no encontrado`);
    }
}