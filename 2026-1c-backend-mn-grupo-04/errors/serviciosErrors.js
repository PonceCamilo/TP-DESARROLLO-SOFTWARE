export class ServicioError extends Error {
    constructor(status, message) {
        super(message)
        this.status = status
        this.name = this.constructor.name
    }
}

export class EspecialidadNotFoundError extends ServicioError {
    constructor(id) {
        super(404, `Especialidad con id ${id} no encontrada`)
    }
}

export class EspecialidadMissingFieldsError extends ServicioError {
    constructor(data) {
        const fields = ['nombre'].filter(field => !data[field]);
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export class PracticaNotFoundError extends ServicioError {
    constructor(id) {
        super(404, `Practica con id ${id} no encontrada`)
    }
}

export class PracticaMissingFieldsError extends ServicioError {
    constructor(data) {
        const fields = ['nombre', 'duracion', 'tipo', 'costo'].filter(field => !data[field]);
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export class DuracionInvalidaError extends ServicioError {
    constructor() {
        super(400, 'La duración debe ser mayor a 0 minutos')
    }
}

export class CostoInvalidoError extends ServicioError {
    constructor() {
        super(400, 'El costo debe ser mayor a 0')
    }
}