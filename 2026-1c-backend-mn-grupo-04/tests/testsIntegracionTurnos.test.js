import app from '../app.js'
import {EstadoTurno} from "../enums/estadoTurno.js";
import mongoose from "mongoose";
import { MongoDBClient } from "../database.js";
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
        return MongoDBClient.connect().then(() => {
            console.log("Conectado a la base de datos para los tests");
        });
    });

    afterAll(() => {
        return mongoose.connection.close().then(() => {
            console.log("Conexión a la base de datos cerrada");
        });
    });

    beforeEach(() => {
        server = app.listen(0, '127.0.0.1')
        return new Promise((resolve) => server.once('listening', resolve)).then(() => {
            const {port} = server.address()
            baseUrl = `http://127.0.0.1:${port}`
        })
    })

    afterEach(() => {
        return cerrarServidor(server)
    })

    let turnoBase;

    it('GET /turnos devuelve los turnos cargados', () => {
        return requestJson(baseUrl, '/turnos').then(({ response, body}) => {
            expect(response.status).toBe(200)
            const turnos = body.data ? body.data : body;
            expect(Array.isArray(turnos)).toBe(true)
            expect(turnos.length).toBeGreaterThan(0)
            turnoBase = turnos.find(t => t.estado === 'DISPONIBLE' && t.medico && t.medico.nombre) || turnos[0];
        })
    })

    it('GET /turnos/:id devuelve un turno existente', () => {
        const idTurno = turnoBase._id || turnoBase.idTurno;
        return requestJson(baseUrl, `/turnos/${idTurno}`).then(({response, body}) => {
            expect(response.status).toEqual(200)
            expect(body._id || body.idTurno).toBe(idTurno)
        })
    })

    it('POST /turnos crea un turno nuevo', () => {
        const idMedico = turnoBase.medico._id || turnoBase.medico.idMedico || turnoBase.medico;
        const idSede = turnoBase.sede ? (turnoBase.sede._id || turnoBase.sede.idSede || turnoBase.sede) : null;

        const nuevoTurno = {
            medico: idMedico,
            paciente: null,
            fechaHora: new Date("2029-04-24T10:00:00"),
            sede: idSede,
            estado: 'DISPONIBLE',
            historialEstados: ['DISPONIBLE'],
            costo: null
        }

        return requestJson(baseUrl, '/turnos', {
            method: 'POST',
            body: JSON.stringify(nuevoTurno)
        }).then(({ response, body }) => {
            expect(response.status).toBe(201)
            expect(body._id || body.idTurno).toBeDefined()
        })
    })
/*
    it('PATCH /turnos/:id reserva un turno', () => {
        const idTurno = turnoBase._id || turnoBase.idTurno;

        return requestJson(baseUrl, `/turnos/${idTurno}`, {
            method: 'PATCH',
            body: JSON.stringify({
                turno: turnoBase,
                paciente: { idPaciente: 999, usuario: 'paciente.test', dni: '99999999', nombre: 'Paciente Test', obraSocial: 'Test OS', plan: 'Plan Test' },
                costo: 12345,
                estado: 'RESERVADO',
                usuario: { tipoUsuario: 'PACIENTE', nombreUsuario: 'paciente.test' }
            })
        }).then(({ response, body }) => {
            expect(response.status).toEqual(200)
            expect(body.estado).toEqual('RESERVADO')
        })
    })
/*
    it('PATCH /turnos/:id cancela un turno reservado', () => {
        const idTurno = turnoBase._id || turnoBase.idTurno;

        return requestJson(baseUrl, `/turnos/${idTurno}`, {
            method: 'PATCH',
            body: JSON.stringify({
                turno: { ...turnoBase, estado: 'RESERVADO' },
                estado: 'CANCELADO',
                motivo: 'Turno cancelado por el paciente',
                usuario: { tipoUsuario: 'PACIENTE', nombreUsuario: 'paciente.test' }
            })
        }).then(({ response, body }) => {
            expect(response.status).toEqual(200)
            expect(body.estado).toEqual('CANCELADO')
        })
    })
*/
    it('GET /turnos/medico/:id devuelve los turnos de un medico', () => {
        const idMedico = turnoBase.medico._id || turnoBase.medico.idMedico || turnoBase.medico;
        return requestJson(baseUrl, `/turnos/medico/${idMedico}`).then(({response, body}) => {
            expect([200, 404]).toContain(response.status)
        })
    })
});
