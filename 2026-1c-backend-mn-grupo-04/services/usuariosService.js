import { UsuariosRepository } from "../repositories/usuariosRepository.js"
import { UsuariosValidator } from "../validators/usuariosValidator.js"
import { CredencialesInvalidasError } from "../errors/usuariosErrors.js"


export class UsuariosService {

    constructor({usuariosRepository = UsuariosRepository.instance(),
                    usuariosValidator = UsuariosValidator.instance()} = {}) {

        this.usuariosRepository = usuariosRepository
        this.usuariosValidator = usuariosValidator}

    toDTO(usuario) {
        return {id: usuario.id || usuario._id,
            nombreUsuario: usuario.nombreUsuario,
            tipoUsuario: usuario.tipoUsuario,
            notificaciones: usuario.notificaciones
        }
    }


    crearUsuario(data) {

        return this.usuariosValidator.usuarioUnico(data.nombreUsuario).then(() => {
            return this.usuariosRepository.crearUsuario(data)}).then(nuevo => {
            return this.toDTO(nuevo)
        })
    }

    login(data) {
        this.usuariosValidator.camposLogin(data)

        return this.usuariosRepository.obtenerPorNombreUsuario(data.nombreUsuario).then(usuario => {
            if (!usuario || usuario.password !== data.password) {
                throw new CredencialesInvalidasError()
            }

            return this.toDTO(usuario)
        })
    }


    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}