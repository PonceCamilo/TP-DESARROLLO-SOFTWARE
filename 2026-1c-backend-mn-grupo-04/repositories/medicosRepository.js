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

    agregarEspecialidad(idMedico, especialidad) {
        return this.model.findByIdAndUpdate(
            idMedico,
            { $push: { especialidades: especialidad } },
            { new: true }
        )
    }

    modificarEspecialidad(idMedico, idEspecialidad, data) {
        const campos = {}
        if (data.nombre) campos['especialidades.$.nombre'] = data.nombre
        if (data.duracion) campos['especialidades.$.duracion'] = data.duracion
        if (data.costo) campos['especialidades.$.costo'] = data.costo

        return this.model.findOneAndUpdate(
            { _id: idMedico, 'especialidades._id': idEspecialidad },
            { $set: campos },
            { new: true }
        )
    }

    eliminarEspecialidad(idMedico, idEspecialidad) {
        return this.model.findByIdAndUpdate(
            idMedico,
            { $pull: { especialidades: { _id: idEspecialidad } } },
            { new: true }
        )
    }

    agregarPractica(idMedico, practica) {
        return this.model.findByIdAndUpdate(
            idMedico,
            { $push: { practicas: practica } },
            { new: true }
        )
    }

    modificarPractica(idMedico, idPractica, data) {
        const campos = {}
        if (data.nombre) campos['practicas.$.nombre'] = data.nombre
        if (data.tipo) campos['practicas.$.tipo'] = data.tipo
        if (data.duracion) campos['practicas.$.duracion'] = data.duracion
        if (data.costo) campos['practicas.$.costo'] = data.costo

        return this.model.findOneAndUpdate(
            { _id: idMedico, 'practicas._id': idPractica },
            { $set: campos },
            { new: true }
        )
    }

    eliminarPractica(idMedico, idPractica) {
        return this.model.findByIdAndUpdate(
            idMedico,
            { $pull: { practicas: { _id: idPractica } } },
            { new: true }
        )
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}