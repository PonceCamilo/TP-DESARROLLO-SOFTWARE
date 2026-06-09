import { DisponibilidadModel } from "../schemas/disponibilidadHorariaSchema.js"

export class DisponibilidadesRepository {

    constructor() {
        this.model = DisponibilidadModel
    }

    obtenerDisponibilidades() {

        return this.model.find({eliminado: false})
    }

    obtenerDisponibilidadesPorMedicoId(medicoId) {

        return this.model.find({medicoId, eliminado: false})
    }

    obtenerDisponibilidadPorId(id) {

        return this.model.findById(id)
    }

    crearDisponibilidad(data) {

        const nuevaDisponibilidad =
            new this.model(data)

        return nuevaDisponibilidad.save()
    }

    modificarDisponibilidad(id, data) {

        return this.model.findByIdAndUpdate(id, data, { returnDocument: 'after' }
        )
    }

    eliminarDisponibilidad(id) {

        return this.model.findByIdAndDelete(id)
    }

    eliminarDisponibilidadSoft(id) {

        return this.model.findByIdAndUpdate(id,{eliminado: true}, { returnDocument: 'after' })
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}