import {MedicosRepository} from "../repositories/medicosRepository.js";
import {MedicoNotFoundError} from "../errors/medicosErrors.js";
import {DisponibilidadesValidator} from "../validators/disponibilidadesValidator.js";
import {MedicosValidator} from "../validators/medicosValidator.js";

export class MedicosService {

    constructor({ medicosRepository = MedicosRepository.instance(),
                    medicosValidator = MedicosValidator.instance()} = {} ) {
        this.medicosValidator = medicosValidator
        this.medicosRepository = medicosRepository
    }

    obtenerMedicos(){
        return this.medicosRepository.obtenerMedicos()
    }

    obtenerMedicoPorId(idMedico){
        const id = Number(idMedico)
        return this.medicosRepository.obtenerMedicoPorId(id)
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(id)
                return medico
            })
    }

    crearMedico(data){
        this.medicosValidator.matricula(data)
        return this.medicosValidator.matriculaUnica(data)
            .then(() => this.medicosValidator.usuarioUnico(data))
            .then(() => this.medicosRepository.crearMedico(data))
    }


    modificarMedico(id, data){
        this.medicosValidator.matricula(data)
        return this.medicosValidator.matriculaUnica(data)
            .then(() => this.medicosValidator.usuarioUnico(data))
            .then(() => this.medicosRepository.modificarMedico(Number(id), data))
            .then(modificado => {
                    if (!modificado) throw new MedicoNotFoundError(id)
                    return modificado
            })
    }

    eliminarMedico(id){
        return this.medicosRepository.eliminarMedico(Number(id)).then(eliminado => {
            if (!eliminado) throw new MedicoNotFoundError(id)
            return eliminado
        })
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}