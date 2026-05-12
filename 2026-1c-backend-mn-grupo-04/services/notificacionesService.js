import { UsuariosRepository } from "../repositories/usuariosRepository.js"
import { NotificacionNotFoundError } from "../errors/notificacionesErrors.js"

export class NotificacionesService {

    constructor({usuariosRepository = UsuariosRepository.instance() } = {}) {

        this.usuariosRepository = usuariosRepository
    }

    toDTO(notificacion) {
        return {id: notificacion.id || notificacion._id,
            destinatario: notificacion.destinatario,
            remitente: notificacion.remitente,
            mensaje: notificacion.mensaje,
            leida: notificacion.leida,
        }
    }

    obtenerNotificacionesLeidas(user) {

        return this.usuariosRepository.obtenerNotificacionesLeidas(user).then(notificaciones => {

            return notificaciones.map(notificacion => this.toDTO(notificacion))
        })
    }

    obtenerNotificacionesNoLeidas(user) {

        return this.usuariosRepository.obtenerNotificacionesNoLeidas(user).then(notificaciones => {

            return notificaciones.map(notificacion => this.toDTO(notificacion))
        })
    }

    marcarComoLeida(id) {

        return this.usuariosRepository.marcarComoLeida(id).then(modificada => {
            if (!modificada) {throw new NotificacionNotFoundError(id)}
            return this.toDTO(modificada)
        })
    }

    crearNotificacion(remitente, destinatario, mensaje){

        const notificacion = {
            destinatario,
            remitente,
            mensaje,
            leida: false
        }

        return this.usuariosRepository.crearNotificacion(destinatario, notificacion)
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}