import { PacienteModel } from '../schemas/pacienteSchema.js';

export class PacienteRepository {
    constructor() {
        this.model = PacienteModel;
    }

    obtenerPacientes(filtros) {
        return this.model.find(filtros);
    }

    /*buscarPorId(id) {
        return this.pacienteModel.findById(id).populate('planId').exec();
    }*/

    obtenerPacientePorId(idPaciente) {
        return this.model.findById(idPaciente);
    }

    guardar(pacienteData) {
        const nuevoPaciente = new this.model(pacienteData);
        return nuevoPaciente.save();
    }

    obtenerPaciente(filtro) {
        return this.model.findOne(filtro);
    }

    static instance(){
        this._instance ||= new this();

        return this._instance;
    }
}