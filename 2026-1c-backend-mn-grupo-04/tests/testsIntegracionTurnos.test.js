import app from '../app.js'
import { resetearRepositorioSingletonConMuestras } from './helpers/turnosTestSetup.js'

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
            expect(body[0].estado).toBe('DISPONIBLE')
        })
    })

    it('GET /turnos/:id devuelve un turno existente', () => {
        return requestJson(baseUrl, '/turnos/4').then(({response, body}) => {
            expect(response.status).toEqual(200)
            expect(body.idTurno).toEqual(4)
            expect(body.estado).toBe( 'RESERVADO')
            expect(body.historialEstados).toEqual( ['RESERVADO'])
        })
    })

    it('POST /turnos crea un turno nuevo', () => {
        const nuevoTurno = {
            medico: { idMedico: 999, nombre: 'Dra. Test', especialidad: 'Pruebas' },
            paciente: { idPaciente: 999, nombre: 'Paciente Test', obraSocial: 'Particular' },
            fecha: '2027-06-01',
            hora: '10:30',
            fechaHora: '2027-06-01T10:30:00',
            sede: 'Sede Test',
            practica: 'Consulta de prueba',
            estado: 'DISPONIBLE',
            historialEstados: ['DISPONIBLE'],
            costo: 12345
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
            expect(body.medico.idMedico).toBe(999)

            return requestJson(baseUrl, '/turnos')
        }).then(after => {
            expect(after.body.length).toBe(bodyBeforeLength + 1)
        })
    })

    it('PATCH /turnos/:id cancela un turno reservado', () => {
        return requestJson(baseUrl, '/turnos/4', {
            method: 'PATCH',
            body: JSON.stringify({ estado: 'CANCELADO' })
        }).then(({ response, body }) => {
            expect(response.status).toEqual(200)
            expect(body.idTurno).toEqual(4)
            expect(body.estado).toEqual('CANCELADO')
            expect(body.historialEstados.at(-1).estado).toEqual('CANCELADO')
        })
    })
})
