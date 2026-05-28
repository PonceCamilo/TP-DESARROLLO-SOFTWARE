import {ObraSocialModel} from "../schemas/obraSocialSchema.js";

export class ObrasSocialesRepository {

    constructor() {

        this.model = ObraSocialModel;
    }

    crearObraSocial(data) {

        const nuevoObraSocial =
            new this.model(data)

        return nuevoObraSocial.save()
    }

    obtenerObraSocialPorId(idObraSocial) {

        return this.model.findById(idObraSocial)
            .populate("planes")
    }

    obtenerObrasSociales() {

        return this.model.find({eliminado: false})
    }

    modificarObraSocial(idObraSocial, data) {

        return this.model.findByIdAndUpdate(idObraSocial, data, { returnDocument: 'after' }
        )
    }

    eliminarObraSocialSoft(idObraSocial) {

        return this.model.findByIdAndUpdate(idObraSocial, {eliminado: true}, { returnDocument: 'after' })
    }

    obtenerPorNombre(nombre){
        return this.model.findOne({ nombre })
    }

    static instance(){
        this._instance ||= new this();

        return this._instance;
    }
}