import {ObrasSocialesRepository} from "../repositories/obrasSocialesRepository.js";
import {ObraSocialNotFoundError} from "../errors/obrasSocialesErrors.js";
import {ObrasSocialesValidator} from "../validators/obrasSocialesValidator.js";

export class ObrasSocialesService {
    constructor(obrasSocialesRepository = ObrasSocialesRepository.instance(),
                obrasSocialesValidator = ObrasSocialesValidator.instance()) {
        this.obrasSocialesRepository = obrasSocialesRepository;
        this.obrasSocialesValidator = obrasSocialesValidator
    }

    toDTO(obraSocial) {
        return {id: obraSocial.id || obraSocial._id,
            nombre: obraSocial.nombre,
            planes: obraSocial.planes,
        }
    }

    obtenerObrasSociales(){
        return this.obrasSocialesRepository.obtenerObrasSociales().then(obrasSociales => {

            return obrasSociales.map(obraSocial => this.toDTO(obraSocial))
        })
    }

    obtenerObraSocialPorId(id) {
        return this.obrasSocialesRepository.obtenerObraSocialPorId(id)
            .then(obraSocial => {
                if (!obraSocial) {throw new ObraSocialNotFoundError(id)}
                return obraSocial;
            });
    }

    crearObraSocial(data){
        return this.obrasSocialesValidator.nombreUnico(data).then(() => {
            return this.obrasSocialesRepository.crearObraSocial(data)
        }).then(nuevo => {
            return this.toDTO(nuevo)
        })
    }

    modificarObraSocial(id, data){
        this.obrasSocialesValidator.dniValido(data)

        return this.obrasSocialesValidator.dniUnico(data).then(() => {
            return this.obrasSocialesValidator.usuarioUnico(data)
        }).then(() => {
            return this.obrasSocialesRepository.modificarObraSocial(id, data)
        }).then(modificada => {
            if (!modificada) {throw new ObraSocialNotFoundError(id)}
            return this.toDTO(modificada)
        })
    }

    eliminarObraSocial(id){
        return this.obrasSocialesRepository.eliminarObraSocialSoft(id).then(eliminada => {
            if (!eliminada) {throw new ObraSocialNotFoundError(id)
            }
            return this.toDTO(eliminada)
        })
    }

}