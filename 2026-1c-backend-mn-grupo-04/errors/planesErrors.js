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

export class CoberturaMissingFieldsError extends PlanError {
    constructor(data) {
        const fields = ['servicioId', 'nivelCobertura'].filter(field => !data[field]);
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export class PlanDuplicadaError extends PlanError{
    constructor(obraSocial, nombre) {
        super(409, `El plan de nombre ${nombre} ya existe para la obra social ${obraSocial}`);
    }
}


export class PlanCoberturaNotFoundError extends PlanError {
    constructor(idPlan, idCobertura) {
        super(404, `El plan ${idPlan} o la cobertura ${idCobertura} no existe`);
    }
}

export class NivelCoberturaNotFoundError extends PlanError {
    constructor() {
        super(400, 'El nivel de cobertura ingresado no es valido');
    }
}

export class CoberturaDuplicadaError extends PlanError{
    constructor(servicioId, planId) {
        super(409, `La cobertura de servicio ${servicioId} ya existe en el plan ${planId}`);
    }
}
