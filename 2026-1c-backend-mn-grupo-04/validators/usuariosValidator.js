import { UsuarioMissingFieldsError, TipoUsuarioNotFoundError, UsuarioRepetidoError } from "../errors/usuariosErrors.js"
import { UsuariosRepository } from "../repositories/usuariosRepository.js"

export class UsuariosValidator {

    constructor({ usuariosRepository = UsuariosRepository.instance() } = {} ){
        this.usuariosRepository = usuariosRepository
    }

    camposCreacion(data) {
        if (!data.nombreUsuario || !data.password || !data.tipoUsuario)
            throw new UsuarioMissingFieldsError(data)
    }

    tipoUsuarioValido(tipoUsuario) {
        if(!Object.values(tipoUsuario).includes(data.tipoUsuario)){
            throw new TipoUsuarioNotFoundError()
        }
    }

    usuarioUnico(nombreUsuario){
        const nombre = this.usuariosRepository.obtenerPorNombreUsuario(nombreUsuario)
        if(!nombre) {
            throw new UsuarioRepetidoError(nombreUsuario)
        }
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}