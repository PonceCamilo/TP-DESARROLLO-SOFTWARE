import app from '../app.js'
import { resetearRepositorioSingletonConMuestras } from './helpers/turnosTestSetup.js'
import {EstadoTurno} from "../enums/estadoTurno.js";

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
            expect(body[0].idTurno).toBe(1)
            expect(body[0].estado).toBe(EstadoTurno.DISPONIBLE)
            expect(body[0].historialEstados).toEqual([EstadoTurno.DISPONIBLE])
        })
    })

    it('GET /turnos/:id devuelve un turno existente', () => {
        return requestJson(baseUrl, '/turnos/4').then(({response, body}) => {
            expect(response.status).toEqual(200)
            expect(body.idTurno).toEqual(4)
            expect(body.estado).toBe( EstadoTurno.RESERVADO)
            expect(body.historialEstados).toEqual( [EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO] )
        })
    })

    it('POST /turnos crea un turno nuevo', () => {
        const nuevoTurno = {
            medico: { idMedico: 900, nombre: 'Dra. Test', especialidad: 'Pruebas' },
            fechaHora: '2045-06-01T10:30:00',
            sede: 'Sede Test',
            especialidad: "Ginecologia",
            practica: "Ecografia pelvica"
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
            expect(body.idTurno).toBe(13)
            expect(body.medico.idMedico).toBe(900)
            expect(body.paciente).toBe(null)

            return requestJson(baseUrl, '/turnos')
        }).then(after => {
            expect(after.body.length).toBe(bodyBeforeLength + 1)
        })
    })

    it('PATCH /:id cancela un turno reservado', () => {
        return requestJson(baseUrl, '/turnos/4', {
            method: 'PATCH',
            body: JSON.stringify({ estado: EstadoTurno.CANCELADO })
        }).then(({ response, body }) => {
            expect(response.status).toEqual(200)
            expect(body.idTurno).toEqual(4)
            expect(body.estado).toEqual(EstadoTurno.CANCELADO)
            expect(body.historialEstados).toEqual([{estado: EstadoTurno.DISPONIBLE}, {estado: EstadoTurno.RESERVADO}, { estado: EstadoTurno.CANCELADO
            }])
        })
    })

    it('PATCH /:id reserva un turno', () => {
        return requestJson(baseUrl, '/turnos/3', {
            method: 'PATCH',
            body: JSON.stringify({
                estado: EstadoTurno.RESERVADO,
                turno : {
                    paciente: { idPaciente: 999, nombre: 'Paciente Test', obraSocial: 'Test OS' },
                    costo: 12345
                }
            })
        }).then(({ response, body }) => {
            expect(response.status).toEqual(200)
            expect(body.idTurno).toEqual(3)
            expect(body.estado).toEqual(EstadoTurno.RESERVADO)
            expect(body.historialEstados).toEqual([EstadoTurno.DISPONIBLE, EstadoTurno.RESERVADO])
            expect(body.paciente.idPaciente).toEqual(999)
            expect(body.costo).toEqual(12345)
        })
    })
})
