import {EspecialidadModel} from "../schemas/especialidadSchema.js"

export class EspecialidadesRepository {

    constructor() {

        this.model = EspecialidadModel
    }

    crearEspecialidad(data) {

        const nuevaEspecialidad =
            new this.model(data)

        return nuevaEspecialidad.save()
    }

    obtenerEspecialidades(){
        return this.model.find({eliminado: false})
    }

    obtenerPorId(id){
        return this.model.findById(id)
    }

    modificarEspecialidad(idEspecialidad, data) {
        return this.model.findByIdAndUpdate(idEspecialidad, data, { returnDocument: 'after' })
    }

    eliminarEspecialidadSoft(idEspecialidad) {

        return this.model.findByIdAndUpdate(idEspecialidad, {eliminado: true}, { returnDocument: 'after' })
    }

    obtenerEspecialidadPorId(idEspecialidad) {
        return this.model.findById(idEspecialidad);
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}