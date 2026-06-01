import { UsuarioModel } from "../schemas/usuarioSchema.js"

export class UsuariosRepository {

    constructor() {

        this.model = UsuarioModel
    }

    crearUsuario(data) {

        const nuevoUsuario =
            new this.model(data)

        return nuevoUsuario.save()
    }

    obtenerPorNombreUsuario(nombreUsuario) {
        return this.model.findOne({ nombreUsuario })
    }

    obtenerNotificacionesNoLeidas(nombreUsuario) {
        return this.model.findOne({ nombreUsuario })
            .then(usuario => {
                if (!usuario) return []
                return usuario.notificaciones.filter(n => !n.leida)
            })
    }

    obtenerNotificacionesLeidas(nombreUsuario) {
        return this.model.findOne({ nombreUsuario })
            .then(usuario => {
                if (!usuario) return []
                return usuario.notificaciones.filter(n => n.leida)
            })
    }

    marcarComoLeida(id) {
        return this.model.findOneAndUpdate({ 'notificaciones._id': id },
            { $set: { 'notificaciones.$.leida': true } },
            { returnDocument: 'after' }
        )
    }

    crearNotificacion(destinatario, notificacion) {
        return this.model.findOneAndUpdate(
            {nombreUsuario: destinatario},
            { $push: { notificaciones: notificacion } },
            { returnDocument: 'after' }
        )
    }


    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}