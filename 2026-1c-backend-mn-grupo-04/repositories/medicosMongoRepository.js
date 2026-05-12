import { MedicoModel } from "../schemas/medicoSchema.js"

export class MedicosRepository {

    constructor() {

        this.model = MedicoModel
    }

    crearMedico(data) {

        const nuevoMedico =
            new this.model(data)

        return nuevoMedico.save()
    }

    obtenerPorUsuario(usuario) {

        return this.model.findOne({ usuario })
    }

    obtenerPorMatricula(matricula) {

        return this.model.findOne({ matricula })
    }

    obtenerMedicoPorId(idMedico) {

        return this.model.findById(idMedico)
    }

    obtenerMedicos() {

        return this.model.find()
    }

    modificarMedico(idMedico, data) {

        return this.model.findByIdAndUpdate(
            idMedico,
            data,
            { new: true }
        )
    }

    eliminarMedico(idMedico) {

        return this.model
            .findByIdAndDelete(idMedico)
    }

    eliminarMedicoSoft(idMedico) {

        return this.model.findByIdAndUpdate(
            idMedico,
            {
                eliminado: true
            },
            {
                new: true
            }
        )
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}