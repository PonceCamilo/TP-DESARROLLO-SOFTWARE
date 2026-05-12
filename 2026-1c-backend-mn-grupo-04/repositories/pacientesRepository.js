import { Paciente } from '../models/paciente.js';

export class PacienteRepository {
    constructor() {
        this.pacienteModel = Paciente;
    }

    buscarPorId(id) {
        return this.pacienteModel.findById(id).populate('planId').exec();
    }


    guardar(pacienteData) {
        const nuevoPaciente = new this.pacienteModel(pacienteData);
        return nuevoPaciente.save();
    }

    static instance(){
        this._instance ||= new this();

        return this._instance;
    }
}