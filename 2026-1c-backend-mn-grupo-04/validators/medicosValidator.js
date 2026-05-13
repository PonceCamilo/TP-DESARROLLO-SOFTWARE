import { MedicoMissingFieldsError, MatriculaInvalidaError, UsuarioDuplicadoError, MatriculaDuplicadaError } from "../errors/medicosErrors.js"
import {MedicosRepository} from "../repositories/medicosRepository.js";

export class MedicosValidator {

    constructor({ medicosRepository = MedicosRepository.instance() } = {} ){
        this.medicosRepository = medicosRepository
    }

    camposCreacion(data) {
        if (!data.usuario || !data.matricula || !data.nombre || !data.sedes )
            throw new MedicoMissingFieldsError(data)
    } //este va en el controller

    matricula(data){
        if(data.matricula){
            const matricula = String(data.matricula)

            if (!/^\d{4}$/.test(matricula)) {
                throw new MatriculaInvalidaError()
            }
        }
    }

    usuarioUnico(data){
        if(data.usuario) {
            return this.medicosRepository
                .obtenerPorUsuario(data.usuario)
                .then(medico => {

                    if (medico) {
                        throw new UsuarioDuplicadoError(data.usuario)
                    }
                })
        }
        return Promise.resolve()
    }

    matriculaUnica(data){
        if(data.matricula){
            return this.medicosRepository
                .obtenerPorMatricula(data.matricula)
                .then(medico => {

                    if (medico) {
                        throw new MatriculaDuplicadaError(data.matricula)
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