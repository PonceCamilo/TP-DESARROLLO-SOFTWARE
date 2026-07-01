import request from "supertest";
import mongoose from "mongoose";
import "dotenv/config";
import app from "../../app.js";
import { generarToken } from "../../config/jwt.js";
import { UsuarioModel } from "../../schemas/usuarioSchema.js";
import { PacienteModel } from "../../schemas/pacienteSchema.js";
import { PracticaModel } from "../../schemas/practicaSchema.js";
import { ObraSocialModel } from "../../schemas/obraSocialSchema.js";
import { PlanModel } from "../../schemas/planSchema.js";
import { TurnoModel } from "../../schemas/turnoSchema.js";
import { TipoUsuario } from "../../enums/tipoUsuario.js";
import { EstadoTurno } from "../../enums/estadoTurno.js";
import { NivelDeCobertura } from "../../enums/nivelDeCobertura.js";

const MONGO_TEST_URI =
    process.env.MONGODB_URI_TEST ||
    `${process.env.MONGODB_URI || "mongodb://admin:secret@127.0.0.1:27017"}/${
        (process.env.MONGODB_DB_NAME || "sweet-medical") + "-test"
    }?authSource=admin`;

beforeAll(async () => {
    await mongoose.connect(MONGO_TEST_URI);

    const dbName = mongoose.connection.name;
    if (!dbName || !dbName.toLowerCase().includes("test")) {
        throw new Error(
            `Conexión insegura para tests: la base "${dbName}" no parece ser una base de pruebas ` +
            `(se espera que el nombre contenga "test"). Revisá MONGODB_URI_TEST / MONGODB_DB_NAME.`
        );
    }
});

afterEach(async () => {
    await mongoose.connection.dropDatabase();
});

afterAll(async () => {
    await mongoose.disconnect();
});

async function crearTurnoDisponibleDePrueba({ medicoId, practica }) {
    const [turno] = await TurnoModel.create(
        [
            {
                medico: {
                    _id: medicoId,
                    matricula: "MP-12345",
                    nombre: "Dra. Ana Gomez",
                    usuario: "ana.gomez",
                    especialidad: "Cardiologia",
                    practicas: [
                        {
                            _id: practica._id,
                            nombre: practica.nombre,
                            tipo: practica.tipo,
                            duracion: practica.duracion,
                            costo: practica.costo
                        }
                    ]
                },
                fechaHoraInicio: new Date(Date.now() + 24 * 60 * 60 * 1000),
                fechaHoraFin: new Date(Date.now() + 24 * 60 * 60 * 1000 + 30 * 60 * 1000),
                sede: { nombre: "Sede Centro", direccion: "Av. Corrientes 1234, CABA" },
                especialidad: { nombre: "Cardiologia" },
                estado: EstadoTurno.DISPONIBLE
            }
        ],
        { validateBeforeSave: false }
    );

    return turno;
}

describe("turnosController - búsqueda de turnos con cálculo de costo según cobertura", () => {
    it("devuelve el turno disponible con el costo calculado según la cobertura PARCIAL del plan del paciente", async () => {
        const practica = await PracticaModel.create({
            nombre: "Consulta cardiológica",
            tipo: "Consulta",
            duracion: 30,
            costo: 10000
        });

        const obraSocial = await ObraSocialModel.create({ nombre: "OSDE" });

        const plan = await PlanModel.create({
            nombre: "Plan 210",
            obraSocialId: obraSocial._id,
            coberturasServicios: [
                { servicioId: practica._id, nivelCobertura: NivelDeCobertura.PARCIAL }
            ]
        });

        const paciente = await PacienteModel.create({
            usuario: "paciente.test",
            dni: "30111222",
            nombre: "Juan Paciente",
            plan: plan._id
        });

        const usuario = await UsuarioModel.create({
            nombreUsuario: "paciente.test",
            password: "12345678",
            tipoUsuario: TipoUsuario.PACIENTE
        });

        const medicoId = new mongoose.Types.ObjectId();

        const turno = await crearTurnoDisponibleDePrueba({ medicoId, practica });

        const token = generarToken({
            idUsuario: usuario._id,
            idPerfil: paciente._id,
            tipoUsuario: TipoUsuario.PACIENTE
        });

        const res = await request(app)
            .get("/turnos")
            .query({ estado: EstadoTurno.DISPONIBLE, practicaId: String(practica._id) })
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(1);

        const turnoEncontrado = res.body.data[0];
        expect(turnoEncontrado.idTurno).toBe(String(turno._id));
        expect(turnoEncontrado.tipoCobertura).toBe(NivelDeCobertura.PARCIAL);
        expect(turnoEncontrado.costo).toBe(practica.costo * 0.5);
    });
});