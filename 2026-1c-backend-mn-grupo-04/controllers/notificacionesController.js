import {NotificacionesService} from "../services/notificacionesService.js";

export class NotificacionesController{
    constructor({ notificacionesService = NotificacionesService.instance() } = {} ) {
        this.notificacionesService = notificacionesService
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
        return this.notificacionesService.marcarComoLeida(req.params.idNotificacion)
            .then(notificacion => res.status(200).json(notificacion))
    }

    crearNotificacion(req, res) {
        const { destinatario, mensaje } = req.body;
        const remitente = req.user.nombreUsuario;
        return this.notificacionesService.crearNotificacion(remitente, destinatario, mensaje)
            .then(() => res.status(201).json({ mensaje: 'Notificación enviada' }))
    }

    static instance() {
        this._instance ||= new this()
        return this._instance
    }
}