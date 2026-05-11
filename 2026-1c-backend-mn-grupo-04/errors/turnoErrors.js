export class TurnoError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}
// ID INVÁLIDO
export class TurnoNotFoundError extends TurnoError {
    constructor(idTurno) {
        super(404, `Turno con código ${idTurno} no encontrado`);
    }
}
// ESTADO INVÁLIDO
export class EstadoTurnoNoDisponible extends TurnoError {
    constructor(_estado) {
        super(404, "no existe un estado con ese nombre")
    }
}
// FECHA INVÁLIDA
export class FechaHoraInvalidaError extends TurnoError {
    constructor(fechaHora){
        super(409, "no es posible crear un turno en la fecha " + fechaHora);
    }
}
// TURNO NO DISPONIBLE
export class TurnoNoDisponibleError extends TurnoError {
    constructor(estado){
        super(409, "no es posible reservar un turno con el estado " + estado);
    }
}
// ERROR REALIZAR
export class TurnoNoRealizableError extends TurnoError {
    constructor(estado){
        super(409, 'no es posible realizar un turno con el estado ' + estado);
    }
}
// SIN DISPONIBILIDAD
export class TurnoSinDisponibilidadError extends TurnoError {
    constructor() {
        super(409, "El medico no tiene disponibilidad en esa fecha y hora.");
    }
}
// ERROR RESERVAR
export class TurnoNoReservableError extends TurnoError {
    constructor(estado) {
        super(409, 'no es posible reservar un turno con el estado ' + estado);
    }
}
// ERROR CANCELAR
export class TurnoNoCancelableError extends TurnoError {
    constructor(estado) {
        super(409, `No se puede cancelar un turno en estado ${estado}`); // test de cancelar un turno reservado
    }
}
// ERROR CANCELAR POR TIEMPO
export class TurnoNoCancelableTimeError extends TurnoError {
    constructor() {
        super(409, `No se puede cancelar un turno con menos de 1 hora de anticipación`);
    }
}
// ERROR CONFIRMAR
export class TurnoNoConfirmableError extends TurnoError {
    constructor(estado) {
        super(409, `No se puede confirmar un turno en estado ${estado}`);
    }
}
// PARAMETROS INVALIDOS
export class ParametrosInvalidosError extends TurnoError {
    constructor() {
        super(422, "Hay parametros invalidos");
    }
}
