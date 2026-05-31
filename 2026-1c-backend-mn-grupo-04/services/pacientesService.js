import {PacienteRepository} from "../repositories/pacientesRepository.js";

export class PacientesService {
    constructor(pacienteRepository = PacienteRepository.instance()) {
        this.pacienteRepository = pacienteRepository;
    }

    obtenerPacientes(filtros) {
        return this.pacienteRepository.obtenerPacientes(filtros);
    }

    obtenerPacientePorId(idPaciente) {
        return this.pacientesRepository.obtenerPacientePorId(idPaciente).then(paciente => {
            if (!paciente) {
                // no hay errores de pacientes creados
                throw new Error("Paciente no encontrado");
            }
            return paciente;
        });
    }
    /*obtenerPacientePorId(id) {
        return this.pacienteRepository.findById(id)
            .then(paciente => {
                if (!paciente) {
                    throw new Error("Paciente no encontrado");
                }
                return paciente;
            });
    }*/

    obtenerPaciente(filtro) {
        return this.pacienteRepository.obtenerPaciente(filtro);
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