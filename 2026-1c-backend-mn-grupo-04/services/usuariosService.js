import { UsuariosRepository } from "../repositories/usuariosRepository.js"
import { UsuariosValidator } from "../validators/usuariosValidator.js"
import {UsuarioInexistenteError} from "../errors/usuariosErrors.js";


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

    obtenerPorId(id) {
        return this.usuariosRepository.obtenerPorId(id);
    }

    crearUsuario(data) {

        return this.usuariosValidator.usuarioUnico(data.nombreUsuario).then(() => {
            return this.usuariosRepository.crearUsuario(data)}).then(nuevo => {
            return this.toDTO(nuevo)
        })
    }

    buscarPorNombreUsuario(nombreUsuario) {
        return this.usuariosRepository.obtenerPorNombreUsuario(nombreUsuario).then(usuario => {
            if(!usuario) {
                throw new UsuarioInexistenteError()
            }
            return this.toDTO(usuario)
        })
    }

    eliminarUsuario(id) {
        return this.usuariosRepository.eliminarUsuario(id).then(usuario => {
            if (!usuario) {
                throw new UsuarioInexistenteError()
            }
            return this.toDTO(usuario)
        })
    }

    eliminarUsuarioFisico(id) {
        return this.usuariosRepository.eliminarUsuarioFisico(id).then(usuario => {
            if (!usuario) {
                throw new UsuarioInexistenteError()
            }
            return this.toDTO(usuario)
        })
    }


    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}