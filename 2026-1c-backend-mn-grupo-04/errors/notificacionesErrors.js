export class NotificacionError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}

export class NotificacionNotFoundError extends NotificacionError {
    constructor(id) {
        super(404, `Notificacion con id ${id} no encontrada`);
    }
}