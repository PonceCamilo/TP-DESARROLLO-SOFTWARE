import { PacienteMissingFieldsError, DniInvalidoError, UsuarioDuplicadoError, DniDuplicadoError } from "../errors/pacientesErrors.js"
import {PacientesRepository} from "../repositories/pacientesRepository.js";

export class PacientesValidator {

    constructor({ pacientesRepository = PacientesRepository.instance() } = {} ){
        this.pacientesRepository = pacientesRepository
    }

    camposCreacion(data) {
        if (!data.nombre || !data.usuario || !data.dni)
            throw new PacienteMissingFieldsError(data)
    }

    dniValido(data){
        if(data.dni){
            const dni = String(data.dni)

            if (!/^\d{8}$/.test(dni)) {
                throw new DniInvalidoError()
            }
        }
    }

    usuarioUnico(data){
        if(data.usuario) {
            return this.pacientesRepository
                .obtenerPorUsuario(data.usuario)
                .then(paciente => {

                    if (paciente) {
                        throw new UsuarioDuplicadoError(data.usuario)
                    }
                })
        }
        return Promise.resolve()
    }

    dniUnico(data){
        if(data.dni){
            return this.pacientesRepository
                .obtenerPorDni(data.dni)
                .then(paciente => {

                    if (paciente) {
                        throw new DniDuplicadoError(data.dni)
                    }
                })
        }
        return Promise.resolve()
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}