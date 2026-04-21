import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it } from 'node:test'

import app from '../app.js'
import { resetearRepositorioSingletonConMuestras } from './helpers/turnosTestSetup.js'

const cerrarServidor = (server) => new Promise((resolve) => server.close(resolve))

const requestJson = async (baseUrl, path, options = {}) => {
    const headers = { ...(options.headers ?? {}) }

    if (options.body !== undefined && headers['Content-Type'] === undefined) {
        headers['Content-Type'] = 'application/json'
    }

    const response = await fetch(`${baseUrl}${path}`, {
        ...options,
        headers
    })

    const contentType = response.headers.get('content-type') ?? ''
    const body = contentType.includes('application/json')
        ? await response.json()
        : await response.text()

    return { response, body }
}

describe('Tests de integracion de Turnos', () => {
    let server
    let baseUrl

    beforeEach(async () => {
        await resetearRepositorioSingletonConMuestras()

        server = app.listen(0, '127.0.0.1')
        await new Promise((resolve) => server.once('listening', resolve))

        const { port } = server.address()
        baseUrl = `http://127.0.0.1:${port}`
    })

    afterEach(async () => {
        await cerrarServidor(server)
    })

    it('GET /turnos devuelve los turnos sembrados', async () => {
        const { response, body } = await requestJson(baseUrl, '/turnos')

        assert.equal(response.status, 200)
        assert.equal(Array.isArray(body), true)
        assert.equal(body.length, 12)
        assert.equal(body[0].idTurno, 1)
        assert.equal(body[0].estado, 'DISPONIBLE')
    })

    it('GET /turnos/:id devuelve un turno existente', async () => {
        const { response, body } = await requestJson(baseUrl, '/turnos/4')

        assert.equal(response.status, 200)
        assert.equal(body.idTurno, 4)
        assert.equal(body.estado, 'RESERVADO')
        assert.deepEqual(body.historialEstados, ['RESERVADO'])
    })

    it('GET /turnos/:id inexistente responde 404', async () => {
        const { response, body } = await requestJson(baseUrl, '/turnos/999')

        assert.equal(response.status, 404)
        assert.equal(body.error, 'Turno con código 999 no encontrado')
    })

    it('POST /turnos crea un turno nuevo', async () => {
        const nuevoTurno = {
            medico: { idMedico: 999, nombre: 'Dra. Test', especialidad: 'Pruebas' },
            paciente: { idPaciente: 999, nombre: 'Paciente Test', obraSocial: 'Particular' },
            fecha: '2025-06-01',
            hora: '10:30',
            fechaHora: '2025-06-01T10:30:00',
            sede: 'Sede Test',
            practica: 'Consulta de prueba',
            estado: 'RESERVADO',
            historialEstados: ['RESERVADO'],
            costo: 12345
        }

        const before = await requestJson(baseUrl, '/turnos')

        const { response, body } = await requestJson(baseUrl, '/turnos', {
            method: 'POST',
            body: JSON.stringify(nuevoTurno)
        })

        const after = await requestJson(baseUrl, '/turnos')

        assert.equal(response.status, 201)
        assert.equal(body.idTurno, 13)
        assert.equal(body.medico.idMedico, 999)
        assert.equal(after.body.length, before.body.length + 1)
    })

    it('PATCH /turnos/:id/cancelar cancela un turno reservado', async () => {
        const { response, body } = await requestJson(baseUrl, '/turnos/4/cancelar', {
            method: 'PATCH'
        })

        assert.equal(response.status, 200)
        assert.equal(body.idTurno, 4)
        assert.equal(body.estado, 'CANCELADO')
        assert.equal(body.historialEstados.at(-1), 'CANCELADO')
    })

    it('PATCH /turnos/:id/cancelar rechaza un turno realizado', async () => {
        const { response, body } = await requestJson(baseUrl, '/turnos/9/cancelar', {
            method: 'PATCH'
        })

        assert.equal(response.status, 409)
        assert.equal(body.error, 'No se puede cancelar un turno en estado REALIZADO')
    })
})
