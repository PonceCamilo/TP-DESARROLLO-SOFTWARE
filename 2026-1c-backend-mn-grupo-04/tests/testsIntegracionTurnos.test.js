import app from '../app.js'
import { resetearRepositorioSingletonConMuestras } from './helpers/turnosTestSetup.js'
import {EstadoTurno} from "../enums/estadoTurno.js";
import mongoose from "mongoose";
import connectDB from "../database.js";
import 'dotenv/config.js'

const cerrarServidor = (server) => {
    // Si no hay servidor, resolvemos inmediatamente (evita errores si beforeEach falló)
    if (!server) return Promise.resolve()

    return new Promise((resolve, reject) => {
        try {
            server.close((err) => {
                if (err) return reject(err)
                resolve()
            })
        } catch (err) {
            // Por seguridad, si close lanza, no queremos que el afterEach falle
            resolve()
        }
    })
}

const requestJson = (baseUrl, path, options = {}) => {
    const headers = { ...(options.headers ?? {}) }

    if (options.body !== undefined && headers['Content-Type'] === undefined) {
        headers['Content-Type'] = 'application/json'
    }

    return fetch (`${baseUrl}${path}`, {
        ...options,
        headers
    }).then(response => {
        const contentType = response.headers.get('content-type') ?? ''
        const bodyPromise = contentType.includes('application/json')
            ? response.json()
            : response.text()

        return bodyPromise.then( body => ({ response, body }))
    })
}

describe('Tests de integracion de Turnos', () => {
    let server
    let baseUrl

    beforeAll(() => {
        return connectDB().then(() => {
            console.log("Conectado a la base de datos para los tests");
        });
    });

    afterAll(() => {
        return mongoose.connection.close().then(() => {
            console.log("Conexión a la base de datos cerrada");
        });
    });

    beforeEach( () => {

        return resetearRepositorioSingletonConMuestras().then(() => {
            server = app.listen(0, '127.0.0.1')
            return new Promise((resolve) => server.once('listening', resolve))}).then(() => {
                const { port } = server.address()
                baseUrl = `http://127.0.0.1:${port}`
            })
    })

    afterEach(() => {
        return cerrarServidor(server)
    })

    it('GET /turnos devuelve los turnos cargados', () => {
        return requestJson(baseUrl, '/turnos').then(({ response, body}) => {
            expect(response.status).toBe(200)
            expect(Array.isArray(body)).toBe(true)
            expect(body.length).toBe(12)
            expect(body[0].estado).toBe(EstadoTurno.DISPONIBLE)
            expect(body[0].historialEstados).toEqual([EstadoTurno.DISPONIBLE])
        })
    })

    it('GET /turnos/:id devuelve un turno existente', () => {
        return requestJson(baseUrl, '/turnos/4').then(({response, body}) => {
            expect(response.status).toEqual(200)
            expect(body.estado).toBe( EstadoTurno.RESERVADO)
            expect(body.historialEstados).toEqual( [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO] )
        })
    })

    it('POST /turnos crea un turno nuevo', () => {
        const nuevoTurno = {
            medico: {
                usuario: "camilo.ponce",
                matricula: "MP-75548",
                nombre: "Dr. Camilo Ponce",
                especialidades: [{ nombre: "Clinica Medica", duracion: 20, costo: 10000 }],
                practica: { nombre: "Control general", tipo: "Consulta", duracion: 20, costo: 10000 },
                sedes: [
                    { nombre: "Sede Centro", direccion: "Av. Corrientes 1234, CABA" },
                    { nombre: "Sede Norte",  direccion: "Av. Cabildo 2345, CABA" }
                ],
                disponibilidades: [
                    { diaSemana: "Martes", horaInicio: "08:00", horaFin: "14:00" },
                    { diaSemana: "Jueves", horaInicio: "08:00", horaFin: "14:00" }
                ],
                diasAVerDisponibilidades: 30
            },
            paciente: null,
            fechaHora: new Date("2029-04-24T10:00:00"),
            sede: { nombre: "Sede Norte", direccion: "Av. Cabildo 2345, CABA" },
            estado: EstadoTurno.DISPONIBLE,
            historialEstados: [EstadoTurno.DISPONIBLE],
            costo: null
        }

        let bodyBeforeLength;

        return requestJson(baseUrl, '/turnos').then(before => {
            bodyBeforeLength = before.body.length
            return requestJson(baseUrl, '/turnos', {
                method: 'POST',
                body: JSON.stringify(nuevoTurno)
            })
        }).then(({ response, body }) => {
            expect(response.status).toBe(201)
            expect(body.medico.idMedico).toBe(6)
            expect(body.idTurno).toBe(13)

            return requestJson(baseUrl, '/turnos')
        }).then(after => {
            expect(after.body.length).toBe(13)
        })
    })

    it('PATCH /turnos/:id cancela un turno reservado', () => {
        // Obtenemos primero el turno real desde la API para usarlo en el body del PATCH.
        return requestJson(baseUrl, '/turnos/4')
            .then(({ response: getResponse, body: turno }) => {
                expect(getResponse.status).toBe(200)
                expect(turno.estado).toBe(EstadoTurno.RESERVADO)

                // El controlador actualmente valida req.body.turno.estado, y el servicio usa cambioEstadoTurno.estado.
                // Para que ambos pasen, enviamos el turno dentro de `turno` y el estado también en el nivel raíz.
                return requestJson(baseUrl, '/turnos/4', {
                    method: 'PATCH',
                    body: JSON.stringify({
                        turno: {
                            idTurno: turno.idTurno,
                            estado: turno.estado
                        },
                        estado: EstadoTurno.CANCELADO
                    })
                })
            })
            .then(({ response, body }) => {
                expect(body.idTurno).toBe(4)
                expect(response.status).toEqual(200)
                expect(body.estado).toEqual(EstadoTurno.CANCELADO)
                expect(body.historialEstados).toEqual([EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO, EstadoTurno.CANCELADO])
            })
    })

    it('PATCH /:id/reservar reserva un turno', () => {
        return requestJson(baseUrl, '/turnos/1/reservar', {
            method: 'PATCH',
            body: JSON.stringify({
                paciente: {
                    idPaciente: 999,
                    usuario: 'paciente.test',
                    dni: '99999999',
                    nombre: 'Paciente Test',
                    obraSocial: 'Test OS',
                    plan: 'Plan Test'
                },
                costo: 12345,
                estado: EstadoTurno.RESERVADO
            })
        }).then(({ response, body }) => {
            expect(response.status).toEqual(200)
            expect(body.idTurno).toBe(1)
            expect(body.estado).toEqual(EstadoTurno.RESERVADO)
            expect(body.historialEstados).toEqual([EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO])
            expect(body.paciente.idPaciente).toEqual(999)
            expect(body.costo).toEqual(12345)
        })
    })

    it('GET /turnos/medico/:id devuelve los turnos de un medico', () => {
        return requestJson(baseUrl, '/turnos/medico/3').then(({response, body}) => {
            expect(response.status).toEqual(200)
            expect(Array.isArray(body)).toBe(true)
            expect(body.length).toBe(2)
            expect(body.every(turno => turno.medico.idMedico === 3)).toBe(true)
        })
    })
})