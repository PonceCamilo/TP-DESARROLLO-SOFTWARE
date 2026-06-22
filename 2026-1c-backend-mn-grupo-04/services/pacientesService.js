import {PacientesRepository} from "../repositories/pacientesRepository.js";
import {PacienteNotFoundError} from "../errors/pacientesErrors.js";
import {PacientesValidator} from "../validators/pacientesValidator.js";
import {UsuariosValidator} from "../validators/usuariosValidator.js";

export class PacientesService {
    constructor({pacientesRepository = PacientesRepository.instance(),
                pacientesValidator = PacientesValidator.instance(),
                usuariosValidator = UsuariosValidator.instance()} = {} ) {
        this.pacientesRepository = pacientesRepository;
        this.pacientesValidator = pacientesValidator
        this.usuariosValidator = usuariosValidator
    }

    toDTO(paciente) {
        return {id: paciente.id || paciente._id,
            usuario: paciente.usuario,
            dni: paciente.dni,
            nombre: paciente.nombre,
            plan: paciente.plan
        }
    }

    obtenerPacientes(){
        return this.pacientesRepository.obtenerPacientes().then(pacientes => {

            return pacientes.map(paciente => this.toDTO(paciente))
        })
    }

    obtenerPacientePorId(id) {
        return this.pacientesRepository.obtenerPacientePorId(id)
            .then(paciente => {
                if (!paciente) {
                    throw new PacienteNotFoundError(id);
                }
                return this.toDTO(paciente);
            });
    }

    obtenerPaciente(filtro) {
        return this.pacientesRepository.obtenerPaciente(filtro);
    }

    crearPaciente(data){
        this.pacientesValidator.dniValido(data)

        return this.pacientesValidator.dniUnico(data).then(() => {
            return this.usuariosValidator.usuarioValido(data.usuario)
        }).then(() => {
            return this.pacientesValidator.planValido(data)
        }).then(() => {
            return this.pacientesRepository.crearPaciente(data)
        }).then(nuevo => {
            return this.toDTO(nuevo)
        })
    }

    modificarPaciente(id, data){
        this.pacientesValidator.dniValido(data)

        return this.pacientesValidator.dniUnico(data).then(() => {
            return this.usuariosValidator.usuarioValido(data.usuario)
        }).then(() => {
            return this.pacientesValidator.planValido(data)
        }).then(() => {
            return this.pacientesRepository.modificarPaciente(id, data)
        }).then(modificado => {
            if (!modificado) {throw new PacienteNotFoundError(id)}
            return this.toDTO(modificado)
        })
    }

    eliminarPaciente(id){
        return this.pacientesRepository.eliminarPacienteSoft(id).then(eliminado => {
            if (!eliminado) {throw new PacienteNotFoundError(id)
            }
            return this.toDTO(eliminado)
        })
    }

    obtenerPlanDePaciente(pacienteId) {
        return this.obtenerPacientePorId(pacienteId)
            .then(paciente => paciente.planId); //paciente.plan
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}