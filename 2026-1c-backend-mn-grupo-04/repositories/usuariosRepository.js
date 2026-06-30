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
        return this.model.findOne({ nombreUsuario, eliminado : false } )
    }

    obtenerNotificacionesNoLeidas(nombreUsuario) {
        return this.model.findOne({ nombreUsuario })
            .then(usuario => {
                if (!usuario) return []
                return usuario.notificaciones
                    .filter(n => !n.leida)
                    .sort((a, b) => b.createdAt - a.createdAt)
            })
    }

    obtenerNotificacionesLeidas(nombreUsuario) {
        return this.model.findOne({ nombreUsuario })
            .then(usuario => {
                if (!usuario) return []
                return usuario.notificaciones
                    .filter(n => n.leida)
                    .sort((a, b) => b.createdAt - a.createdAt)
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

    eliminarUsuario(id) {
        return this.model.findByIdAndUpdate(
            id,
            { eliminado: true },
            { returnDocument: 'after' }
        )
    }

    eliminarUsuarioFisico(id) {
        return this.model.findByIdAndDelete(id)
    }

    obtenerPorId(id) {
        return this.model.findOne({ _id: id, eliminado: false })
    }

    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}