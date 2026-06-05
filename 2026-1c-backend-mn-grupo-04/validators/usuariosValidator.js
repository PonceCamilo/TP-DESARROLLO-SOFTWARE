import { UsuarioMissingFieldsError, TipoUsuarioNotFoundError, UsuarioRepetidoError, LoginMissingFieldsError } from "../errors/usuariosErrors.js"
import { UsuariosRepository } from "../repositories/usuariosRepository.js"
import { TipoUsuario } from "../enums/tipoUsuario.js"

export class UsuariosValidator {

    constructor({ usuariosRepository = UsuariosRepository.instance() } = {} ){
        this.usuariosRepository = usuariosRepository
    }

    camposCreacion(data) {
        if (!data.nombreUsuario || !data.password || !data.tipoUsuario)
            throw new UsuarioMissingFieldsError(data)
    }

    camposLogin(data) {
        if (!data.nombreUsuario || !data.password)
            throw new LoginMissingFieldsError()
    }

    tipoUsuarioValido(data) {
        if(!Object.values(TipoUsuario).includes(data.tipoUsuario)){
            throw new TipoUsuarioNotFoundError()
        }
    }

    usuarioUnico(nombreUsuario){
        return this.usuariosRepository.obtenerPorNombreUsuario(nombreUsuario).then(usuario => {
            if (usuario) {throw new UsuarioRepetidoError(nombreUsuario)}
            })
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}