import { MedicosRepository } from "../repositories/medicosRepository.js"
import { MedicoNotFoundError } from "../errors/medicosErrors.js"
import { EspecialidadNotFoundError, PracticaNotFoundError } from "../errors/serviciosErrors.js"
import { ServiciosValidator } from "../validators/serviciosValidator.js"
import { Especialidad } from "../models/especialidad.js"
import { Practica } from "../models/practica.js"

export class ServiciosService {
    constructor({ medicosRepository = MedicosRepository.instance(),
                    serviciosValidator = ServiciosValidator.instance() } = {}) {
        this.medicosRepository = medicosRepository
        this.serviciosValidator = serviciosValidator
        this.sigIdEsp = 1
        this.sigIdPra = 1
    }

    crearEspecialidad(medicoId, data) {
        return this.medicosRepository.obtenerMedicoPorId(Number(medicoId))
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                medico.agregarEspecialidad(new Especialidad(this.sigIdEsp++, data.nombre))
                return medico
            })
    }

    modificarEspecialidad(medicoId, idEspecialidad, data) {
        return this.medicosRepository.obtenerMedicoPorId(Number(medicoId))
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                const modificada = medico.modificarEspecialidad(Number(idEspecialidad), data)
                if (!modificada) throw new EspecialidadNotFoundError(idEspecialidad)
                return modificada
            })
    }

    eliminarEspecialidad(medicoId, idEspecialidad) {
        return this.medicosRepository.obtenerMedicoPorId(Number(medicoId))
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                const eliminada = medico.eliminarEspecialidad(Number(idEspecialidad))
                if (!eliminada) throw new EspecialidadNotFoundError(idEspecialidad)
                return eliminada
            })
    }

    crearPractica(medicoId, data) {
        return this.medicosRepository.obtenerMedicoPorId(Number(medicoId))
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                medico.agregarPractica(new Practica(
                    this.sigIdPra++,
                    data.nombre,
                    data.tipo,
                    data.duracion,
                    data.costo
                ))
                return medico
            })
    }

    modificarPractica(medicoId, idPractica, data) {
        return this.medicosRepository.obtenerMedicoPorId(Number(medicoId))
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                const modificada = medico.modificarPractica(Number(idPractica), data)
                if (!modificada) throw new PracticaNotFoundError(idPractica)
                return modificada
            })
    }

    eliminarPractica(medicoId, idPractica) {
        return this.medicosRepository.obtenerMedicoPorId(Number(medicoId))
            .then(medico => {
                if (!medico) throw new MedicoNotFoundError(medicoId)
                const elimanada = medico.eliminarPractica(Number(idPractica))
                if (!elimanada) throw new PracticaNotFoundError(idPractica)
                return elimanada
            })
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}