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

export class MedicoMissingFieldsError extends MedicoError {
    constructor(data) {
        const fields = ['usuario', 'matricula', 'nombre'].filter(field => !data[field]);
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export class MatriculaInvalidaError extends MedicoError {
    constructor() {
        super(400, `La matricula debe tener exactamente 4 digitos numericos`);
    }
}

export class UsuarioDuplicadoError extends MedicoError {
    constructor(usuario) {
        super(409, `el usuario ${usuario} ya existe`);
    }
}

export class MatriculaDuplicadaError extends MedicoError {
    constructor(matricula) {
        super(400, `La matricula ${matricula} ya existe`);
    }
}