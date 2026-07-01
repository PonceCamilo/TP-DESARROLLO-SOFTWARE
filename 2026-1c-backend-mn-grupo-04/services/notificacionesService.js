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
            fecha: notificacion.createdAt,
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
        return this.usuariosRepository.marcarComoLeida(id)
            .then(usuario => {
                if (!usuario) throw new NotificacionNotFoundError(id)
                const notificacion = usuario.notificaciones.find(n => n._id.toString() === id.toString())
                return this.toDTO(notificacion)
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

    generarMensajeCambioTurno(data) {

        let cambios = []

        if (data.estado) {
            cambios.push(`cambiar el estado del turno a ${data.estado}`)
        }

        if (data.fechaHoraInicio) {
            cambios.push(`cambiar la fecha y horario a ${data.fechaHoraInicio}`)
        }

        if (data.sede) {
            cambios.push(`cambiar la sede`)
        }

        if (data.practica) {
            cambios.push(`cambiar la práctica`)
        }

        return `Estimado paciente, el médico desea ${cambios.join(", ")}`
    }

    generarMensajeReservaMedico(turno) {

        return `Estimado médico, se le asignó un nuevo turno. Paciente: ${turno.paciente.nombre}. Fecha: ${turno.fechaHoraInicio}. Sede: ${turno.sede.nombre}.`
    }

    generarMensajeReservaPaciente(turno) {

        return `Estimado paciente, su turno fue reservado correctamente. Médico: ${turno.medico.nombre}. Fecha: ${turno.fechaHora}. Sede: ${turno.sede.nombre}`
    }

    generarMensajeCancelado(turno, motivo){
        return `Se ha cancelado el turno del dia ${turno.fechaHoraInicio}, con el medico ${turno.medico.nombre}, en la sede ${turno.sede.nombre}. Motivo de cancelacion: ${motivo}`
    }


    generarMensajeConfirmado(turno) {
        const nombrePractica = turno.practica?.nombre || 'Consulta';
        return `Se ha confirmado el turno para la fecha ${turno.fechaHoraInicio} con el médico ${turno.medico.nombre}, para la práctica ${nombrePractica}.`
    }


    static instance() {

        this._instance ||= new this()

        return this._instance
    }
}