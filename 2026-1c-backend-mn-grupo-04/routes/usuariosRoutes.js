import { Router } from "express"
import { UsuariosController } from "../controllers/usuariosController.js"

const router = Router()
const usuariosController = UsuariosController.instance()

router.route('/')
    .post((req, res) => usuariosController.crearUsuario(req, res))

router.route('/login')
    .post((req, res, next) => usuariosController.login(req, res, next))

export default router