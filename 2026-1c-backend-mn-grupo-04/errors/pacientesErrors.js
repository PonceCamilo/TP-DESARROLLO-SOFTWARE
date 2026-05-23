import {MedicoError} from "./medicosErrors.js";

export class PacienteError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}

export class PacienteMissingFieldsError extends PacienteError {
    constructor(data) {
        const fields = ['nombre', 'usuario', 'dni'].filter(field => !data[field]);
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export class PacienteNotFoundError extends PacienteError {
    constructor(id) {
        super(404, `Paciente con id ${id} no encontrado`);
    }
}

export class DniInvalidoError extends PacienteError {
    constructor() {
        super(400, `El DNI debe tener exactamente 8 digitos numericos`);
    }
}

export class DniDuplicadoError extends MedicoError {
    constructor(dni) {
        super(400, `El DNI ${dni} ya existe`);
    }
}

export class PlanNoValidoError extends PacienteError {
    constructor(planId) {
        super(400, `El plan ${planId} no es valido`);
    }
}