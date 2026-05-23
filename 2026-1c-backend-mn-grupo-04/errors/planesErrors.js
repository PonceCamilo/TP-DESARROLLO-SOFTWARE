export class PlanError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}

export class PlanNotFoundError extends PlanError {
    constructor(id) {
        super(404, `Plan con id ${id} no encontrado`);
    }
}

export class PlanMissingFieldsError extends PlanError {
    constructor(data) {
        const fields = ['nombre', 'obraSocial'].filter(field => !data[field]);
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export class PlanDuplicadaError extends PlanError{
    constructor(obraSocial, nombre) {
        super(409, `El plan de nombre ${nombre} ya existe para la obra social ${obraSocial}`);
    }
}