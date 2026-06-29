
import {PracticaModel} from "../schemas/practicaSchema.js"

export class PracticasRepository {

    constructor() {

        this.model = PracticaModel
    }

    crearPractica(data) {

        const nuevaPractica =
            new this.model(data)

        return nuevaPractica.save()
    }

    obtenerPracticas(){
            return this.model.find({eliminado: false})
    }

    obtenerPorId(id){
        return this.model.findById(id)
    }

    modificarPractica(idPractica, data) {
        return this.model.findByIdAndUpdate(idPractica, data, { returnDocument: 'after' })
    }

    eliminarPracticaSoft(idPractica) {

        return this.model.findByIdAndUpdate(idPractica, {eliminado: true}, { returnDocument: 'after' })
    }

    obtenerPracticaPorId(idPractica) {
        return this.model.findById(idPractica);
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}