import {SedesService} from "../services/sedesService.js";
import {SedesValidator} from "../validators/sedesValidator.js";

export class SedesController {
    constructor({ sedesService = SedesService.instance(),
                    sedesValidator = SedesValidator.instance() } = {} ) {
        this.sedesService = sedesService
        this.sedesValidator = sedesValidator
    }

    obtenerSedes(req, res) {
        this.sedesService.obtenerSedes()
            .then(sedes => res.status(200).json(sedes))
    }

    crearSede(req, res){
        this.sedesValidator.camposCreacion(req.body)

        return this.sedesService.crearSede(req.body)
            .then(sede => res.status(201).json(sede))
    }

    insertarSede(req, res){
        this.sedesValidator.camposCreacionInsertar(req.body)

        return this.sedesService.insertarSede(req.params.idMedico,req.body)
            .then(sede => res.status(201).json(sede))
    }

    quitarSede(req, res) {
        return this.sedesService.quitarSede(req.params.idMedico, req.params.idSede)
            .then(() => res.status(204).send());
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

}