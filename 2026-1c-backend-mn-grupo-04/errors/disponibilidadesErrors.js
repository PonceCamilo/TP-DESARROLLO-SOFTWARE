export class DisponibilidadError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}

export class DisponibilidadDeMedicoNotFoundError extends DisponibilidadError {
    constructor(id) {
        super(404, `Medico con id ${id} no cuenta con disponibilidades en este momento`);
    }
}

export class DisponibilidadNotFoundError extends DisponibilidadError {
    constructor(id) {
        super(404, `Disponibilidad con id ${id} no encontrado`);
    }
}

export class DisponibilidadMissingFieldsError extends DisponibilidadError {
    constructor(data) {
        const fields = ['medicoId', 'diaSemana', 'horaDesde', 'horaHasta'].filter(field => !data[field]);
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export class DiaSemanaNotFoundError extends DisponibilidadError {
    constructor() {
        super(400, 'El dia de la semana ingresado no es valido');
    }
}

export class HorariosError extends DisponibilidadError {
    constructor() {
        super(400, 'horaHasta debe ser mas grande que horaDesde');
    }
}


export class SuperposicionDeDisponibilidadesError extends DisponibilidadError {
    constructor(conflicto) {
        super(
            400,
            `La nueva disponibilidad choca con otra existente: Día: ${conflicto.diaSemana}, Desde: ${conflicto.horaDesde}, Hasta: ${conflicto.horaHasta}`
        )
    }
}