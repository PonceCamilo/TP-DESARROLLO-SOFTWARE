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

    obtenerPorPractica(nombrePractica) {
        const query = {}
        query['practica.nombre'] = nombrePractica

        return this.model.findOne(query)
    }

    modificarMedico(idMedico, data) {

        return this.model.findByIdAndUpdate(idMedico, data, { returnDocument: 'after' }
        )
    }

    eliminarMedico(idMedico) {

        return this.model.findByIdAndDelete(idMedico)
    }

    eliminarMedicoSoft(idMedico) {

        return this.model.findByIdAndUpdate(idMedico, {eliminado: true}, { returnDocument: 'after' })
    }

    agregarEspecialidad(idMedico, especialidad) {
        return this.model.findByIdAndUpdate(
            idMedico,
            { $push: { especialidades: especialidad } },
            { returnDocument: 'after' }
        )
    }

    modificarEspecialidad(idMedico, idEspecialidad, data) {
        const campos = {}
        if (data.nombre) campos['especialidades.$.nombre'] = data.nombre

        return this.model.findOneAndUpdate(
            { _id: idMedico, 'especialidades._id': idEspecialidad },
            { $set: campos },
            { returnDocument: 'after' }
        )
    }

    eliminarEspecialidad(idMedico, idEspecialidad) {
        return this.model.findByIdAndUpdate(
            idMedico,
            { $pull: { especialidades: { _id: idEspecialidad } } },
            { returnDocument: 'after' }
        )
    }

    agregarPractica(idMedico, practica) {
        return this.model.findByIdAndUpdate(
            idMedico,
            { $push: { practicas: practica } },
            { returnDocument: 'after' }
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
            { returnDocument: 'after' }
        )
    }

    eliminarPractica(idMedico, idPractica) {
        return this.model.findByIdAndUpdate(
            idMedico,
            { $pull: { practicas: { _id: idPractica } } },
            { returnDocument: 'after' }
        )
    }

    insertarSede(medicoId, sedeId){
        return this.model.findByIdAndUpdate(
            medicoId,
            { $push: { sedes: sedeId } },
            { returnDocument: 'after' }
        )
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}