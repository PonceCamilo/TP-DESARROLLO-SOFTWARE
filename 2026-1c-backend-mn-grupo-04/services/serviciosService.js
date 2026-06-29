import { MedicosRepository } from "../repositories/medicosRepository.js"
import { MedicoNotFoundError } from "../errors/medicosErrors.js"
import {ServiciosValidator} from "../validators/serviciosValidator.js";
import {PracticasRepository} from "../repositories/practicasRepository.js";
import {EspecialidadesRepository} from "../repositories/especialidadesRepository.js";

export class ServiciosService {
    constructor({ medicosRepository = MedicosRepository.instance(),
                serviciosValidator = ServiciosValidator.instance(),
                practicasRepository = PracticasRepository.instance(),
                especialidadesRepository = EspecialidadesRepository.instance()} = {}) {
        this.medicosRepository = medicosRepository
        this.practicasRepository = practicasRepository
        this.especialidadesRepository = especialidadesRepository
        this.serviciosValidator = serviciosValidator
    }

    toDTOPractica(practica) {
        return {id: practica.id || practica._id,
            nombre: practica.nombre,
            tipo: practica.tipo,
            costo: practica.costo,
            duracion: practica.duracion,
        }
    }

    toDTOEspecialidad(especialidad) {
        return {id: especialidad.id || especialidad._id,
            nombre: especialidad.nombre
        }
    }

    crearEspecialidad(data) {
        return this.especialidadesRepository.crearEspecialidad(data)
            .then(especialidad => {return this.toDTOEspecialidad(especialidad)})
    }

    obtenerEspecialidades(){
        return this.especialidadesRepository.obtenerEspecialidades().then(especialidades => {

            return especialidades.map(especialidad => this.toDTOEspecialidad(especialidad))
        })
    }

    agregarEspecialidad(medicoId, data) {
        return this.serviciosValidator.especialidadExistente(data.id)
            .then(() => this.medicosRepository.obtenerMedicoPorId(medicoId))
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                return this.medicosRepository.agregarEspecialidad(medicoId, data.id)
            })
            .then(medico => medico.especialidades.at(-1))
    }

    modificarEspecialidad(idEspecialidad, data) {
        return this.serviciosValidator.especialidadExistente(idEspecialidad)
            .then(() => this.especialidadesRepository.modificarEspecialidad(idEspecialidad, data))
            .then(modificada => {return this.toDTOEspecialidad(modificada)})
    }

    eliminarEspecialidadDeMedico(medicoId, idEspecialidad) {
        return this.medicosRepository.obtenerMedicoPorId(medicoId)
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                return this.serviciosValidator.especialidadExistente(idEspecialidad)
            }).then(() => {
                return this.medicosRepository.eliminarEspecialidadDeMedico(medicoId, idEspecialidad)
                    .then(eliminada => {return this.toDTOEspecialidad(eliminada)})
            })
    }

    eliminarEspecialidad(idEspecialidad) {
        return this.especialidadesRepository.eliminarEspecialidadSoft(idEspecialidad)
            .then(eliminada => {return this.toDTOEspecialidad(eliminada)})
    }

    obtenerEspecialidadPorId(idEspecialidad) {
        return this.especialidadesRepository.obtenerEspecialidadPorId(idEspecialidad)
    }

    crearPractica(data) {
        return this.practicasRepository.crearPractica(data)
            .then(practica => {return this.toDTOPractica(practica)})
    }

    obtenerPracticas(){
        return this.practicasRepository.obtenerPracticas().then(practicas => {

            return practicas.map(practica => this.toDTOPractica(practica))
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
            .then(() => this.practicasRepository.modificarPractica(idPractica, data))
            .then(modificada => {return this.toDTOPractica(modificada)})
    }

    eliminarPracticaDeMedico(medicoId, idPractica) {
        return this.medicosRepository.obtenerMedicoPorId(medicoId)
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                return this.serviciosValidator.practicaExistente(idPractica)
            }).then(() => {
                return this.medicosRepository.eliminarPracticaDeMedico(medicoId, idPractica)
                    .then(eliminado => {return this.toDTOPractica(eliminado)})
            })
    }

    eliminarPractica(idPractica) {
        return this.practicasRepository.eliminarPracticaSoft(idPractica)
                    .then(eliminado => {return this.toDTOPractica(eliminado)})
    }

    obtenerPracticaPorId(idPractica) {
        return this.practicasRepository.obtenerPracticaPorId(idPractica)
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}