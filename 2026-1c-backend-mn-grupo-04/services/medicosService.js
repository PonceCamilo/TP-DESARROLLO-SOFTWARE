import {MedicosRepository} from "../repositories/medicosRepository.js";
import {MedicoNotFoundError} from "../errors/medicosErrors.js";
//import {MedicosValidator} from "../validators/medicosValidator.js";

export class MedicosService {

    constructor({ medicosRepository = MedicosRepository.instance() } = {} ) {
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
        return this.medicosRepository.crearMedico(data)
    }

    modificarMedico(id, data){
        return this.medicosRepository.modificarMedico(Number(id), data).then(modificado => {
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