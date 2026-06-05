import { UsuariosRepository } from "../repositories/usuariosRepository.js";
import { TurnosRepository } from "../repositories/turnosRepository.js";
import { DatosInvalidosError, UsuarioInexistenteError } from "../errors/usuariosErrors.js"

const usuariosRepository = UsuariosRepository.instance()
const turnosRepository = TurnosRepository.instance()

export const authenticateUser = (req, _res, next) => {


    const nombreUsuario = req.get("X-User")

    if (!nombreUsuario) {
        return next(
            new DatosInvalidosError()
        )
    }

    usuariosRepository.obtenerPorNombreUsuario(nombreUsuario)
        .then(user => {
            if (!user) {
                throw new UsuarioInexistenteError()
            }

            req.user = user
            const ahora = new Date()

            const proximas24Horas = new Date(ahora.getTime() + 24 * 60 * 60 * 1000)
            return turnosRepository.obtenerTurnosEntreFechas(req.user.nombreUsuario, ahora, proximas24Horas).then(turnos => {
                if (turnos.length > 0) {
                    return usuariosRepository.crearNotificacion(req.user.nombreUsuario, {mensaje: "Tiene turnos en las próximas 24 horas"}
                    )}
                })
        }).then(() => {
            next()
        })
        .catch(next)
}