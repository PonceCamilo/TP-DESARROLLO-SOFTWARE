import { SedeMissingFieldsError, SedeIdMissingFieldsError } from "../errors/sedesErrors.js"

export class SedesValidator {

    camposCreacion(data) {
        if (!data.nombre || !data.direccion)
            throw new SedeMissingFieldsError(data)
    }

    camposCreacionInsertar(data) {
        if (!data.id )
            throw new SedeIdMissingFieldsError()
    }

    static instance() {
        this._instance ||= new this()

        return this._instance
    }
}