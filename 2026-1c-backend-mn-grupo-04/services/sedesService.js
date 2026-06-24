import { SedesRepository } from "../repositories/sedesRepository.js"
import { MedicosRepository } from "../repositories/medicosRepository.js"
import { SedeNotFoundError } from "../errors/sedesErrors.js"

export class SedesService {

    constructor({sedesRepository = SedesRepository.instance(),
                medicosRepository = MedicosRepository.instance()} = {}) {

        this.sedesRepository = sedesRepository
        this.medicosRepository = medicosRepository }

    toDTO(sede) {
        return {id: sede.id || sede._id,
            nombre: sede.nombre,
            direccion: sede.direccion,
        }
    }

    obtenerSedes() {
        return this.sedesRepository.obtenerSedes();
    }

    crearSede(data) {
        return this.sedesRepository.crearSede(data).then(nueva => {
            return this.toDTO(nueva)
        })
    }

    insertarSede(medicoId,data){
        return this.sedesRepository.obtenerSedePorId(data.id).then(sede => {
            if (!sede) throw new SedeNotFoundError
            return this.medicosRepository.insertarSede(medicoId,data.id)
        })
    }

    quitarSede(medicoId, sedeId) {
        return this.sedesRepository.obtenerSedePorId(sedeId)
            .then(sede => {
                if (!sede) throw new SedeNotFoundError();
                return this.medicosRepository.quitarSede(medicoId, sedeId);
            });
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}