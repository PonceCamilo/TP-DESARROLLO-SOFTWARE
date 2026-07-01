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

    obtenerPorMatricula(matricula) {

        return this.model.findOne({ matricula })
    }

    obtenerMedicoPorId(idMedico) {

        return this.model.findById(idMedico)
    }

    obtenerMedicos() {

        return this.model.find({eliminado: false})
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

    agregarPractica(idMedico, practicaId) {
        return this.model.findByIdAndUpdate(
            idMedico,
            { $push: { practicas: practicaId } },
            { returnDocument: 'after' }
        )
    }


    eliminarPracticaDeMedico(idMedico, idPractica) {
        return this.model.findByIdAndUpdate(
            idMedico,
            { $pull: { practicas: idPractica } },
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

    quitarSede(medicoId, sedeId) {
        return this.model.findByIdAndUpdate(
            medicoId,
            { $pull: { sedes: sedeId } },
            { returnDocument: 'after' }
        );
    }

    agregarDisponibilidad(medicoId, disponibilidadId) {
        return this.model.findByIdAndUpdate(
            medicoId,
            {
                $push: {
                    disponibilidades: disponibilidadId
                }
            },
            { returnDocument: 'after' }
        )
    }

    eliminarDisponibilidad(medicoId, disponibilidadId){
        return this.model.findByIdAndUpdate(
            medicoId,
            { $pull: { disponibilidades: disponibilidadId } },
            { returnDocument: 'after' }
        );
    }

    obtenerMedicoSegun(filtro) {
        return this.model.findOne(filtro)
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}