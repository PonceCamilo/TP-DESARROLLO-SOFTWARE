import { UsuariosRepository } from "../repositories/usuariosRepository.js";
import { DatosInvalidosError, UsuarioInexistenteError } from "../errors/usuariosErrors.js"

const usuariosRepository = UsuariosRepository.instance()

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

            next()
        })

        .catch(next)
}