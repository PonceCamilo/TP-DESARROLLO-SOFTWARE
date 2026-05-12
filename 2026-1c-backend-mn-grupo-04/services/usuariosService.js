import { UsuariosRepository } from "../repositories/usuariosRepository.js"


export class UsuariosService {

    constructor({usuariosRepository = UsuariosRepository.instance(),
                    usuariosValidator = UsuariosValidator.instance()} = {}) {

        this.usuariosRepository = usuariosRepository
        this.usuariosValidator = usuariosValidator}

    toDTO(usuario) {
        return {id: usuario.id || usuario._id,
            nombreUsuario: usuario.nombreUsuario,
            password: usuario.password,
            tipoUsuario: usuario.tipoUsuario,
            notificaciones: usuario.notificaciones
        }
    }


    crearUsuario(data) {
        this.usuariosValidator.usuarioUnico(data.nombreUsuario)

        return this.usuariosRepository.crearUsuario(data).then(nuevo => {
            return this.toDTO(nuevo)
        })
    }


    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}