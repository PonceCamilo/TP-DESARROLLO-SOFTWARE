import { SedeModel } from "../schemas/sedeSchema.js"

export class SedesRepository {

    constructor() {

        this.model = SedeModel
    }

    crearSede(data) {

        const nuevaSede =
            new this.model(data)

        return nuevaSede.save()
    }

    obtenerSedePorId(id) {
        return this.model.findById(id)
    }


    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}