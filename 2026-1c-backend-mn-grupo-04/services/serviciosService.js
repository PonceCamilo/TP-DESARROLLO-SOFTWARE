import { MedicosRepository } from "../repositories/medicosRepository.js"
import { MedicoNotFoundError } from "../errors/medicosErrors.js"
import { EspecialidadNotFoundError, PracticaNotFoundError } from "../errors/serviciosErrors.js"
import {ServiciosValidator} from "../validators/serviciosValidator.js";
import {ServiciosRepository} from "../repositories/serviciosRepository.js";

export class ServiciosService {
    constructor({ medicosRepository = MedicosRepository.instance(),
                serviciosValidator = ServiciosValidator.instance(),
                serviciosRepository = ServiciosRepository.instance()} = {}) {
        this.medicosRepository = medicosRepository
        this.serviciosRepository = serviciosRepository
        this.serviciosValidator = serviciosValidator
    }

    toDTO(practica) {
        return {id: practica.id || practica._id,
            nombre: practica.nombre,
            tipo: practica.tipo,
            costo: practica.costo,
            duracion: practica.duracion,
        }
    }

    crearEspecialidad(medicoId, data) {
        return this.medicosRepository.obtenerMedicoPorId(medicoId)
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                return this.medicosRepository.agregarEspecialidad(medicoId, {
                    nombre: data.nombre
                })
            })
            .then(medico => medico.especialidades.at(-1))
    }

    modificarEspecialidad(medicoId, idEspecialidad, data) {
        return this.medicosRepository.obtenerMedicoPorId(medicoId)
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                const especialidad = medico.especialidades.id(idEspecialidad)
                if (!especialidad) throw new EspecialidadNotFoundError(idEspecialidad)
                return this.medicosRepository.modificarEspecialidad(medicoId, idEspecialidad, data)
                    .then(medicoActualizado => medicoActualizado.especialidades.id(idEspecialidad))
            })
    }

    eliminarEspecialidad(medicoId, idEspecialidad) {
        return this.medicosRepository.obtenerMedicoPorId(medicoId)
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                const especialidad = medico.especialidades.id(idEspecialidad)
                if (!especialidad) throw new EspecialidadNotFoundError(idEspecialidad)
                return this.medicosRepository.eliminarEspecialidad(medicoId, idEspecialidad)
                    .then(() => especialidad)
            })
    }

    crearPractica(data) {
        return this.serviciosRepository.crearPractica(data)
            .then(practica => {return this.toDTO(practica)})
    }

    obtenerPracticas(){
        return this.serviciosRepository.obtenerPracticas().then(practicas => {

            return practicas.map(practica => this.toDTO(practica))
        })
    }

    agregarPractica(medicoId, data) {
        return this.serviciosValidator.practicaExistente(data.id)
            .then(() => this.medicosRepository.obtenerMedicoPorId(medicoId))
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                return this.medicosRepository.agregarPractica(medicoId, data.id)
            })
            .then(medico => medico.practicas.at(-1))
    }

    modificarPractica(idPractica, data) {
        return this.serviciosValidator.practicaExistente(idPractica)
            .then(() => this.serviciosRepository.modificarPractica(idPractica, data))
            .then(modificada => {return this.toDTO(modificada)})
    }

    eliminarPracticaDeMedico(medicoId, idPractica) {
        return this.medicosRepository.obtenerMedicoPorId(medicoId)
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                return this.serviciosValidator.practicaExistente(idPractica)
            }).then(() => {
                return this.medicosRepository.eliminarPracticaDeMedico(medicoId, idPractica)
                    .then(eliminado => {return this.toDTO(eliminado)})
            })
    }

    eliminarPractica(idPractica) {

        return this.serviciosRepository.eliminarPracticaSoft(idPractica)
                    .then(eliminado => {return this.toDTO(eliminado)})
    }

    obtenerPracticaPorId(idPractica) {
        return this.serviciosRepository.obtenerPracticaPorId(idPractica)
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}