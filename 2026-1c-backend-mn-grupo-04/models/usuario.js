export class Usuario{
    constructor(id, nombreUsuario, password, tipoUsuario, notificaciones = []) {
        this.id = id
        this.nombreUsuario = nombreUsuario
        this.password = password
        this.tipoUsuario = tipoUsuario
        this.notificaciones = notificaciones
    }
}
