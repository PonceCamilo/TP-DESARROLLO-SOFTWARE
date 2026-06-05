export class ObraSocialError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}

export class ObraSocialNotFoundError extends ObraSocialError {
    constructor(id) {
        super(404, `Obra social con id ${id} no encontrada`);
    }
}

export class ObraSocialMissingFieldsError extends ObraSocialError {
    constructor(data) {
        const fields = ['nombre'].filter(field => !data[field]);
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export class ObraSocialDuplicadaError extends ObraSocialError{
    constructor(nombre) {
        super(409, `La obra social de nombre ${nombre} ya existe`);
    }
}