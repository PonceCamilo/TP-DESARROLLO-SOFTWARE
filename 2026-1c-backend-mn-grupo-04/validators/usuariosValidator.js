import { UsuarioMissingFieldsError, TipoUsuarioNotFoundError } from "../errors/usuariosErrors.js"
import {DiaSemana} from "../enums/diaSemana.js";
import {DiaSemanaNotFoundError} from "../errors/disponibilidadesErrors.js";

export class UsuariosValidator {

    camposCreacion(data) {
        if (!data.nombreUsuario || !data.password || !data.tipoUsuario)
            throw new UsuarioMissingFieldsError(data)
    }

    tipoUsuarioValido(tipoUsuario) {
        if(!Object.values(tipoUsuario).includes(data.tipoUsuario)){
            throw new TipoUsuarioNotFoundError()
        }
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}