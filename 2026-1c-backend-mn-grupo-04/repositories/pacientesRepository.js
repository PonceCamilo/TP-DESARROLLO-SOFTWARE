import { Paciente } from '../models/paciente.js';
import {PacienteModel} from "../schemas/pacienteSchema.js";

export class PacientesRepository {

    constructor() {

        this.model = PacienteModel;
    }

    crearPaciente(data) {
        const nuevoPaciente = new this.model(data)
        return nuevoPaciente.save().then(paciente => this.model.findById(paciente._id))
    }

    obtenerPorDni(dni) {

        return this.model.findOne({ dni })
    }

    obtenerPacientePorId(idPaciente) {
        return this.model.findById(idPaciente)
    }

    obtenerPacientes(filtros = {}) {
        const query = { eliminado: false };
        if (filtros.usuarioId) query.usuario = filtros.usuarioId;

        return this.model.find(query);
    }

    modificarPaciente(idPaciente, data) {

        return this.model.findByIdAndUpdate(idPaciente, data, { returnDocument: 'after' }
        )
    }

    eliminarPacienteSoft(idPaciente) {

        return this.model.findByIdAndUpdate(idPaciente, {eliminado: true}, { returnDocument: 'after' })
    }

    /*buscarPorId(id) {
        return this.model.findById(id).populate('planId').exec();
    }


    guardar(pacienteData) {
        const nuevoPaciente = new this.model(pacienteData);
        return nuevoPaciente.save();
    }*/

    obtenerPaciente(filtro) {
        return this.model.findOne(filtro);
    }

    static instance(){
        this._instance ||= new this();

        return this._instance;
    }
}