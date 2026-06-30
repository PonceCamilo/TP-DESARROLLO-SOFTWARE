import {UsuariosService} from "../services/usuariosService.js";
import {UsuariosValidator} from "../validators/usuariosValidator.js";

export class UsuariosController {
    constructor({ usuariosService = UsuariosService.instance(),
                    usuariosValidator = UsuariosValidator.instance() } = {} ) {
        this.usuariosService = usuariosService
        this.usuariosValidator = usuariosValidator
    }

    crearUsuario(req, res){
        this.usuariosValidator.camposCreacion(req.body)
        this.usuariosValidator.tipoUsuarioValido(req.body)

        return this.usuariosService.crearUsuario(req.body)
            .then(usuario => res.status(201).json(usuario))
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    obtenerUsuarioActual(req, res) {
        res.json(req.user);
    }

}