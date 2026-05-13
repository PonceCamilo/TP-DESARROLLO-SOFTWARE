import { Router } from "express"
import { UsuariosController } from "../controllers/usuariosController.js"

const router = Router()
const usuariosController = UsuariosController.instance()

/**
 * @swagger
 * tags:
 * - name: Usuarios
 * description: Gestión de usuarios
 */

/**
 * @swagger
 * /usuarios:
 *   post:
 *     summary: Crea un nuevo usuario
 *     tags:
 *       - Usuarios
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombreUsuario
 *               - password
 *               - tipoUsuario
 *             properties:
 *               nombreUsuario:
 *                 type: string
 *                 example: "drhouse"
 *               password:
 *                 type: string
 *                 example: "1234"
 *               tipoUsuario:
 *                 type: string
 *                 example: "MEDICO"
 *     responses:
 *       201:
 *         description: Usuario creado correctamente.
 *       400:
 *         description: Faltan campos requeridos o el nombre de usuario ya existe.
 */

router.route('/')
    .post((req, res) => usuariosController.crearUsuario(req, res))

export default router