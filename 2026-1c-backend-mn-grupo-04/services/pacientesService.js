import {PacienteRepository} from "../repositories/pacientesRepository.js";

export class PacientesService {
    constructor(pacienteRepository = PacienteRepository.instance()) {
        this.pacienteRepository = pacienteRepository;
    }

    obtenerPacientePorId(id) {
        return this.pacienteRepository.findById(id)
            .then(paciente => {
                if (!paciente) {
                    throw new Error("Paciente no encontrado");
                }
                return paciente;
            });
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