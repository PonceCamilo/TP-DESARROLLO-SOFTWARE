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

    login(req, res, next) {
        return this.usuariosService.login(req.body)
            .then(usuario => res.status(200).json(usuario))
            .catch(next)
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

}