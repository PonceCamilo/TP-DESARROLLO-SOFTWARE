import request from "supertest";
import mongoose from "mongoose";
import "dotenv/config";
import { UsuarioModel } from "../../schemas/usuarioSchema.js";
import { TipoUsuario } from "../../enums/tipoUsuario.js";
import app from "../../app.js";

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

describe("usuariosController", () => {
    it("Crear un usuario correctamente", async () => {

        const body = {
            nombreUsuario: "paciente.test",
            password: "12345678",
            tipoUsuario: TipoUsuario.PACIENTE
        };

        const res = await request(app).post("/usuarios").send(body);

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty("id");
        expect(res.body.nombreUsuario).toBe("paciente.test");
        expect(res.body.tipoUsuario).toBe(TipoUsuario.PACIENTE);

        const usuarioEnDB = await UsuarioModel.findOne({ nombreUsuario: "paciente.test" });
        expect(usuarioEnDB).not.toBeNull();
        expect(usuarioEnDB.tipoUsuario).toBe(TipoUsuario.PACIENTE);
    });

    it("Rechaza la creación si el nombre de usuario ya existe", async () => {

        await UsuarioModel.create({
            nombreUsuario: "medico.test",
            password: "12345678",
            tipoUsuario: TipoUsuario.MEDICO
        });

        const res = await request(app).post("/usuarios").send({
            nombreUsuario: "medico.test",
            password: "otraClave",
            tipoUsuario: TipoUsuario.MEDICO
        });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/ya esta en uso/);

        const cantidad = await UsuarioModel.countDocuments({ nombreUsuario: "medico.test" });
        expect(cantidad).toBe(1);
    });
});

