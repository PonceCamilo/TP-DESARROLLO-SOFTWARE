import { Router } from "express"
import { UsuariosController } from "../controllers/usuariosController.js"

const router = Router()
const usuariosController = UsuariosController.instance()

router.route('/')
    .post((req, res) => usuariosController.crearUsuario(req, res))

export default router