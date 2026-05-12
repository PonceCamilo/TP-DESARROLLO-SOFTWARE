import { MedicosRepository } from "../repositories/medicosRepository.js"
import { MedicoNotFoundError } from "../errors/medicosErrors.js"
import { EspecialidadNotFoundError, PracticaNotFoundError } from "../errors/serviciosErrors.js"

export class ServiciosService {
    constructor({ medicosRepository = MedicosRepository.instance() } = {}) {
        this.medicosRepository = medicosRepository
    }

    crearEspecialidad(medicoId, data) {
        return this.medicosRepository.obtenerMedicoPorId(medicoId)
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                return this.medicosRepository.agregarEspecialidad(medicoId, {
                    nombre: data.nombre,
                    duracion: data.duracion,
                    costo: data.costo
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

    crearPractica(medicoId, data) {
        return this.medicosRepository.obtenerMedicoPorId(medicoId)
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                return this.medicosRepository.agregarPractica(medicoId, {
                    nombre: data.nombre,
                    tipo: data.tipo,
                    duracion: data.duracion,
                    costo: data.costo
                })
            })
            .then(medico => medico.practicas.at(-1))
    }

    modificarPractica(medicoId, idPractica, data) {
        return this.medicosRepository.obtenerMedicoPorId(medicoId)
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                const practica = medico.practicas.id(idPractica)
                if (!practica) throw new PracticaNotFoundError(idPractica)
                return this.medicosRepository.modificarPractica(medicoId, idPractica, data)
                    .then(medicoActualizado => medicoActualizado.practicas.id(idPractica))
            })
    }

    eliminarPractica(medicoId, idPractica) {
        return this.medicosRepository.obtenerMedicoPorId(medicoId)
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                const practica = medico.practicas.id(idPractica)
                if (!practica) throw new PracticaNotFoundError(idPractica)
                return this.medicosRepository.eliminarPractica(medicoId, idPractica)
                    .then(() => practica)
            })
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}