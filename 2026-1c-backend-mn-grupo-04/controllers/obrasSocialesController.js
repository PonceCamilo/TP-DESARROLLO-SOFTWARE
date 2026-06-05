import {ObrasSocialesService} from "../services/obrasSocialesService.js";
import {ObrasSocialesValidator} from "../validators/obrasSocialesValidator.js";

export class ObrasSocialesController {

    constructor({ obrasSocialesService = ObrasSocialesService.instance(),
                    obrasSocialesValidator = ObrasSocialesValidator.instance() } = {} ) {
        this.obrasSocialesService = obrasSocialesService
        this.obrasSocialesValidator = obrasSocialesValidator
    }

    obtenerObrasSociales(req, res){
        return this.obrasSocialesService.obtenerObrasSociales()
            .then(obrasSociales => res.status(200).json(obrasSociales))
    }

    obtenerObraSocialPorId(req, res){
        return this.obrasSocialesService.obtenerObraSocialPorId(req.params.id)
            .then(obraSocial => res.status(200).json(obraSocial))
    }

    crearObraSocial(req, res){
        this.obrasSocialesValidator.camposCreacion(req.body)

        return this.obrasSocialesService.crearObraSocial(req.body)
            .then(obraSocial => res.status(201).json(obraSocial))
    }

    modificarObraSocial(req, res){
        return this.obrasSocialesService.modificarObraSocial(req.params.id,req.body)
            .then(obraSocial => res.status(200).json(obraSocial))
    }

    eliminarObraSocial(req, res){
        return this.obrasSocialesService.eliminarObraSocial(req.params.id)
            .then(obraSocial => res.status(200).json(obraSocial))
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}