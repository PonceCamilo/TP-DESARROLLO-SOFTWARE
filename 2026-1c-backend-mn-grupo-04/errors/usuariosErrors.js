export class UsuarioError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}

export class UsuarioMissingFieldsError extends UsuarioError {
    constructor(data) {
        const fields = ['nombreUsuario', 'password', 'tipoUsuario'].filter(field => !data[field]);
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export class TipoUsuarioNotFoundError extends UsuarioError {
    constructor() {
        super(400, 'El tipo de usuario ingresado no es valido');
    }
}