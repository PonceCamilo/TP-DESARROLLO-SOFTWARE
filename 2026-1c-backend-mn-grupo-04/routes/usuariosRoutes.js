import { Router } from "express"
import { UsuariosController } from "../controllers/usuariosController.js"
import { authenticateUser } from "../middlewares/authenticationHandler.js"

const router = Router()
const usuariosController = UsuariosController.instance()

router.route('/')
    .post((req, res) => usuariosController.crearUsuario(req, res))

router.route('/me')
    .get(authenticateUser, (req, res) => usuariosController.obtenerUsuarioActual(req, res))

export default router