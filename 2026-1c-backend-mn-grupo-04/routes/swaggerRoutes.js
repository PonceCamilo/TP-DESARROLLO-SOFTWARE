import express from "express"
import swaggerUi from "swagger-ui-express"
import YAML from "yamljs"

const router = express.Router()

const disponibilidades = YAML.load(`${process.cwd()}/docs/disponibilidades.yaml`)
const medicos = YAML.load(`${process.cwd()}/docs/medicos.yaml`)
const notificaciones = YAML.load(`${process.cwd()}/docs/notificaciones.yaml`)
const sedes = YAML.load(`${process.cwd()}/docs/sedes.yaml`)
const turnos = YAML.load(`${process.cwd()}/docs/turnos.yaml`)
const usuarios = YAML.load(`${process.cwd()}/docs/usuarios.yaml`)

router.get("/disponibilidades.yaml", (req, res) => res.json(disponibilidades))
router.get("/medicos.yaml", (req, res) => res.json(medicos))
router.get("/notificaciones.yaml", (req, res) => res.json(notificaciones))
router.get("/sedes.yaml", (req, res) => res.json(sedes))
router.get("/turnos.yaml", (req, res) => res.json(turnos))
router.get("/usuarios.yaml", (req, res) => res.json(usuarios))

const options = {
    explorer: true,
    swaggerOptions: {
        urls: [
            { url: "/docs/disponibilidades.yaml", name: "Disponibilidades" },
            { url: "/docs/medicos.yaml", name: "Médicos y Servicios" },
            { url: "/docs/notificaciones.yaml", name: "Notificaciones" },
            { url: "/docs/sedes.yaml", name: "Sedes" },
            { url: "/docs/turnos.yaml", name: "Turnos" },
            { url: "/docs/usuarios.yaml", name: "Usuarios" }
        ],
        supportedSubmitMethods: []
    }
}

router.use("/", swaggerUi.serve, swaggerUi.setup(null, options))

export default router