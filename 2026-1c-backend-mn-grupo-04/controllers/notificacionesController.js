import {NotificacionesService} from "../services/notificacionesService.js";
import {NotificacionesValidator} from "../validators/notificacionesValidator.js";

export class NotificacionesController{
    constructor({ notificacionesService = NotificacionesService.instance(),
                    notificacionesValidator = NotificacionesValidator.instance() } = {} ) {
        this.notifcacionesService = notificacionesService
        this.notificacionesValidator = notificacionesValidator
    }

    obtenerNotificacionesLeidas(req, res){
        return this.notificacionesService.obtenerNotificacionesLeidas(req.params.user)
            .then(notificaciones => res.status(200).json(notificaciones))
    }

    obtenerNotificacionesNoLeidas(req, res){
        return this.notificacionesService.obtenerNotificacionesNoLeidas(req.params.user)
            .then(notificaciones => res.status(200).json(notificaciones))
    }

    marcarComoLeida(req, res){
        return this.notificacionesService.marcarComoLeida(req.params.id)
            .then(notificacion => res.status(200).json(notificacion))
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}