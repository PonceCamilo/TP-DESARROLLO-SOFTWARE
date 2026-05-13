export class SedeError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}

export class SedeMissingFieldsError extends SedeError {
    constructor(data) {
        const fields = ['nombre', 'direccion'].filter(field => !data[field]);
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export class SedeNotFoundError extends SedeError {
    constructor(nombre) {
        super(404, `La sede ${nombre} no existe`);
    }
}

export class SedeIdMissingFieldsError extends SedeError {
    constructor() {
        super(400, `faltan campos requeridos: id`);
    }
}