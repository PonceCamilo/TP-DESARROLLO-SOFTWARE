import { AuthService } from "../services/authService.js";

export class AuthController {

  constructor( {
    authService = AuthService.instance()
               } = {} ) {
    this.authService = authService;
  }

  registrar = (req, res) => {
    this.authService.registrarUsuarios(req.body)
      .then(({ token, usuario, perfil }) => {
        res.status(201).json({
          token,
          usuario: {
            id: usuario.id,
            nombreUsuario: usuario.nombreUsuario,
            tipoUsuario: usuario.tipoUsuario
          },
          perfil
        });
      })
      .catch(error => {
        res.status(400).json({ mensaje: error.message });
      });
  }

  login = (req, res) => {
    const { nombreUsuario, password } = req.body;

    if (!nombreUsuario || !password) {
      return res.status(400).json({ mensaje: "Faltan credenciales" });
    }

    this.authService.loginUsuario(nombreUsuario, password)
      .then(({ token, usuario, perfil }) => {
        res.status(200).json({
          token,
          usuario: {
            id: usuario.id,
            nombreUsuario: usuario.nombreUsuario,
            tipoUsuario: usuario.tipoUsuario
          },
          perfil
        });
      })
      .catch(error => {
        res.status(401).json({ mensaje: error.message });
      });
  }

  static instance() {
    this._instance ||= new this()
    return this._instance
  }
}