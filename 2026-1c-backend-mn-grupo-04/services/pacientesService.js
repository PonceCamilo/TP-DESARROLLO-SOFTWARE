import {PacientesRepository} from "../repositories/pacientesRepository.js";
import {PacienteNotFoundError} from "../errors/pacientesErrors.js";
import {PacientesValidator} from "../validators/pacientesValidator.js";

export class PacientesService {
    constructor(pacientesRepository = PacientesRepository.instance(),
                pacientesValidator = PacientesValidator.instance()) {
        this.pacientesRepository = pacientesRepository;
        this.pacientesValidator = pacientesValidator
    }

    toDTO(paciente) {
        return {id: paciente.id || paciente._id,
            usuario: paciente.usuario,
            dni: paciente.dni,
            nombre: paciente.nombre,
            obraSocial: paciente.obraSocial,
            plan: paciente.plan,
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
                    throw new Error("Paciente no encontrado");
                }
                return paciente;
            });
    }

    crearPaciente(data){
        this.pacientesValidator.dniValido(data)

        return this.pacientesValidator.dniUnico(data).then(() => {
            return this.pacientesValidator.usuarioUnico(data)
        }).then(() => {
            return this.pacientesRepository.crearPaciente(data)
        }).then(nuevo => {
            return this.toDTO(nuevo)
        })
    }

    modificarPaciente(id, data){
        this.pacientesValidator.dniValido(data)

        return this.pacientesValidator.dniUnico(data).then(() => {
            return this.pacientesValidator.usuarioUnico(data)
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
            .then(paciente => paciente.planId);
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}