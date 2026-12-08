import { verificarToken } from "../config/jwt.js";
import {DatosInvalidosError, UsuarioInexistenteError} from "../errors/usuariosErrors.js";
import { TokenInvalidoError } from "../errors/authErrors.js";
import {UsuariosRepository} from "../repositories/usuariosRepository.js";

const usuariosRepository = UsuariosRepository.instance()

export const authenticateUser = (req, _res, next) => {
  const authHeader = req.get("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new DatosInvalidosError());
  }

  const token = authHeader.split(" ")[1];

  let payload;
  try {
    payload = verificarToken(token);
  } catch (error) {
    return next(new TokenInvalidoError());
  }

  usuariosRepository.obtenerPorId(payload.idUsuario)
    .then(user => {
      if (!user) throw new UsuarioInexistenteError();

      req.usuario = { ...payload, nombreUsuario: user.nombreUsuario }; // { idUsuario, idPerfil, tipoUsuario, nombreUsuario }
      req.user = user;

      next();
    })
    .catch(next);
};