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

export class LoginMissingFieldsError extends UsuarioError {
    constructor() {
        super(400, 'Faltan campos requeridos: nombreUsuario, password.');
    }
}

export class TipoUsuarioNotFoundError extends UsuarioError {
    constructor() {
        super(400, 'El tipo de usuario ingresado no es valido');
    }
}

export class UsuarioRepetidoError extends UsuarioError {
    constructor(nombreUsuario) {
        super(400, `El nombre de usuario ${nombreUsuario} ya esta en uso, intente con otro nombre`);
    }
}

export class DatosInvalidosError extends UsuarioError {
    constructor() {
        super(400, 'El nombre de usuario es requerido');
    }
}

export class UsuarioInexistenteError extends UsuarioError {
    constructor() {
        super(400, 'Usuario inexistente');
    }
}

export class CredencialesInvalidasError extends UsuarioError {
    constructor() {
        super(401, 'Credenciales invalidas');
    }
}

export class UsuarioSinPermisosError extends UsuarioError {
    constructor() {
        super(403, 'El usuario no tienes permisos para realizar esta accion');
    }
}