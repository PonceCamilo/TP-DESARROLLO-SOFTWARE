export class AuthError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.name = this.constructor.name;
  }
}

export class MissingFieldsError extends AuthError {
  constructor() {
    super(422, 'Faltan credenciales');
  }
}

export class TokenInvalidoError extends AuthError {
  constructor() {
    super(401, 'Token invalido');
  }
}