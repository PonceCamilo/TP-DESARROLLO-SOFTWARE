import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'

import app from '../app/app.js'
import { cargarMuestrasTurnos } from '../app/index.js'

const cerrarServidor = (server) => new Promise((resolve) => server.close(resolve))

const requestJson = async (baseUrl, path, options = {}) => {
    const response = await fetch(`${baseUrl}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers ?? {})
        }
    })

    const body = await response.json()

    return { response, body }
}

test('integración de endpoints de turnos', async (t) => {
    await cargarMuestrasTurnos()

    const server = app.listen(0, '127.0.0.1')
    await once(server, 'listening')

    const { port } = server.address()
    const baseUrl = `http://127.0.0.1:${port}`

    try {
        await t.test('GET /turnos devuelve los turnos sembrados', async () => {
            const { response, body } = await requestJson(baseUrl, '/turnos')

            assert.equal(response.status, 200)
            assert.equal(Array.isArray(body), true)
            assert.equal(body.length, 12)
            assert.equal(body[0].idTurno, 1)
            assert.equal(body[0].estado, 'DISPONIBLE')
        })

        await t.test('GET /turnos/:id devuelve un turno existente', async () => {
            const { response, body } = await requestJson(baseUrl, '/turnos/4')

            assert.equal(response.status, 200)
            assert.equal(body.idTurno, 4)
            assert.equal(body.estado, 'RESERVADO')
            assert.deepEqual(body.historialEstados, ['RESERVADO'])
        })

        await t.test('GET /turnos/:id inexistente responde 404', async () => {
            const { response, body } = await requestJson(baseUrl, '/turnos/999')

            assert.equal(response.status, 404)
            assert.equal(body.error, 'Turno con código 999 no encontrado')
        })

        await t.test('POST /turnos crea un turno nuevo', async () => {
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

        await t.test('PATCH /turnos/:id/cancelar cancela un turno reservado', async () => {
            const { response, body } = await requestJson(baseUrl, '/turnos/4/cancelar', {
                method: 'PATCH'
            })

            assert.equal(response.status, 200)
            assert.equal(body.idTurno, 4)
            assert.equal(body.estado, 'CANCELADO')
            assert.equal(body.historialEstados.at(-1), 'CANCELADO')
        })

        await t.test('PATCH /turnos/:id/cancelar rechaza un turno realizado', async () => {
            const { response, body } = await requestJson(baseUrl, '/turnos/9/cancelar', {
                method: 'PATCH'
            })

            assert.equal(response.status, 409)
            assert.equal(body.error, 'No se puede cancelar un turno en estado REALIZADO')
        })
    } finally {
        await cerrarServidor(server)
    }
})


