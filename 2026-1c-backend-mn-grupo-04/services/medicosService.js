import { MedicosRepository } from "../repositories/medicosRepository.js"

import { MedicoNotFoundError } from "../errors/medicosErrors.js"

import { MedicosValidator } from "../validators/medicosValidator.js"
import {UsuariosValidator} from "../validators/usuariosValidator.js";

export class MedicosService {

    constructor({medicosRepository = MedicosRepository.instance(),
                    medicosValidator = MedicosValidator.instance(),
                usuariosValidator = UsuariosValidator.instance()} = {}) {

        this.medicosRepository = medicosRepository
        this.medicosValidator = medicosValidator
        this.usuariosValidator = usuariosValidator}

    toDTO(medico) {
        return {id: medico.id || medico._id,
            usuario: medico.usuario,
            matricula: medico.matricula,
            nombre: medico.nombre,
            imagen: medico.imagen ?? null,
            especialidades: medico.especialidades,
            practicas: medico.practicas,
            sedes: medico.sedes,
            disponibilidades: medico.disponibilidades
        }
    }

    obtenerMedicos() {

        return this.medicosRepository.obtenerMedicos().then(medicos => {

            return medicos.map(medico => this.toDTO(medico))
            })
    }

    obtenerMedicosPorPractica(nombrePractica) {
        return this.medicosRepository.obtenerMedicosPorPractica(nombrePractica);
    }

    obtenerMedicoPorId(idMedico) {

        return this.medicosRepository.obtenerMedicoPorId(idMedico).then(medico => {

            if (!medico) {throw new MedicoNotFoundError(idMedico)}

            return this.toDTO(medico)
            })
    }

    obtenerMedicoPorIdUsuario(idUsuario) {
        return this.medicosRepository.obtenerMedicoSegun(idUsuario).then(medico => {
            if(!medico) {
                throw new MedicoNotFoundError()
            }
            return this.toDTO(medico)
        })
    }

    crearMedico(data) {

        this.medicosValidator.matricula(data)

        return this.medicosValidator.matriculaUnica(data).then(() => {
                return this.usuariosValidator.usuarioValido(data.usuario)
        }).then(() => {
                return this.medicosRepository.crearMedico(data)
        }).then(nuevo => {
                return this.toDTO(nuevo)
            })
    }

    modificarMedico(id, data) {

        this.medicosValidator.matricula(data)

        return this.medicosValidator.matriculaUnica(data).then(() => {
            return this.usuariosValidator.usuarioValido(data.usuario)
            }).then(() => {
                return this.medicosRepository.modificarMedico(id, data)
            }).then(modificado => {
                if (!modificado) {throw new MedicoNotFoundError(id)}
                return this.toDTO(modificado)
            })
    }

    eliminarMedico(id) {
        return this.medicosRepository.eliminarMedicoSoft(id).then(eliminado => {
                if (!eliminado) {throw new MedicoNotFoundError(id)
                }
                return this.toDTO(eliminado)
            })
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}