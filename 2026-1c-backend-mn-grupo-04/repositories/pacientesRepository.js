import { Paciente } from '../models/paciente.js';
import {PacienteModel} from "../schemas/pacienteSchema.js";

export class PacientesRepository {

    constructor() {

        this.model = PacienteModel;
    }

    crearPaciente(data) {

        const nuevoPaciente =
            new this.model(data)

        return nuevoPaciente.save()
    }

    obtenerPorDni(dni) {

        return this.model.findOne({ dni })
    }

    obtenerPacientePorId(idPaciente) {

        return this.model.findById(idPaciente)
    }

    obtenerPacientes() {

        return this.model.find({eliminado: false})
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

    /*buscarPorId(id) {
        return this.pacienteModel.findById(id).populate('planId').exec();
    }*/

    obtenerPacientePorId(idPaciente) {
        return this.model.findById(idPaciente);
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