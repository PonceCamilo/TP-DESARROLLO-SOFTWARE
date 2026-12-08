# Plan de Implementación: Flujo de Confirmación de Turnos en Agenda Médica

Dado que deseamos respetar la lógica de negocio del backend (la cual exige que un turno sea `CONFIRMADO` antes de poder marcarlo como `REALIZADO`), implementaremos el botón de "Confirmar" en la agenda del médico y revertiremos la flexibilización previa del validador.

---

## Cambios Propuestos

### Componente Backend

#### [MODIFY] [turnosValidator.js](file:///c:/Users/cesar/DDSW/2026-C1-DDSW/tpi/2026-1c-backend-mn-grupo-04/validators/turnosValidator.js)
Revertir el método `validarTurnoRealizable` a su estado original para que requiera estrictamente el estado `CONFIRMADO`.

```javascript
    validarTurnoRealizable(estadoTurno){
        if(estadoTurno !== EstadoTurno.CONFIRMADO){
            throw new TurnoNoReservadoError("El turno no esta DISPONIBLE")
        }
    }
```

---

### Componente Frontend

#### [MODIFY] [MisTurnosMedico.jsx](file:///c:/Users/cesar/DDSW/2026-C1-DDSW/tpi/2026-1c-frontend-mn-grupo-04/sweet_medical/src/features/misTurnosMedico/MisTurnosMedico.jsx)
Actualizar el componente para:
- Consultar todos los turnos del médico (sin filtrar por `estado=RESERVADO` en la API).
- Filtrar en el frontend para mostrar turnos cuyo estado sea `RESERVADO` o `CONFIRMADO`.
- Si el turno está en estado `RESERVADO`: mostrar el botón **Confirmar Turno** (el cual llama a `PATCH /turnos/${id}` con `{ estado: 'CONFIRMADO' }`).
- Si el turno está en estado `CONFIRMADO`: mostrar el botón **Marcar Realizado** (el cual llama a `PATCH /turnos/${id}` con `{ estado: 'REALIZADO' }`).
- Mantener el botón de **Cancelar** visible para ambos estados.

```javascript
    const cargarTurnos = useCallback(() => {
        if (!usuario?._id) return;
        setCargando(true);
        // Traemos todos los turnos del médico sin forzar estado=RESERVADO en la query
        api.get(`/turnos?medico=${usuario._id}&limit=100`)
            .then(res => {
                const turnosRaw = res.data.data || [];
                const turnosMapeados = turnosRaw.map(t => ({
                    id: t.idTurno || t._id,
                    medico: t.medico,
                    fecha: t.fechaHoraInicio ? new Date(t.fechaHoraInicio).toLocaleDateString('es-AR', {
                        day: '2-digit', month: '2-digit', year: 'numeric'
                    }) : 'Fecha pendiente',
                    hora: t.fechaHoraInicio ? new Date(t.fechaHoraInicio).toLocaleTimeString('es-AR', {
                        hour: '2-digit', minute: '2-digit'
                    }) : 'Hora pendiente',
                    sede: t.sede?.nombre || 'Sede Central',
                    estadoReal: t.estado,
                    paciente: t.paciente,
                    practica: t.practica?.nombre || t.practica || 'Consulta',
                    especialidad: t.especialidad?.nombre || t.especialidad || 'General',
                    fechaHoraInicio: t.fechaHoraInicio
                }));
                setTurnos(turnosMapeados);
                setCargando(false);
            })
            .catch(error => {
                console.error('Error al cargar los turnos del médico:', error);
                setCargando(false);
            });
    }, [usuario?._id]);

    useEffect(() => {
        cargarTurnos();
    }, [cargarTurnos]);

    // Filtramos en frontend por RESERVADO y CONFIRMADO
    const turnosFiltrados = turnos.filter(t => t.estadoReal === 'RESERVADO' || t.estadoReal === 'CONFIRMADO');

    const handleConfirmarTurno = (id) => {
        api.patch(`/turnos/${id}`, { estado: 'CONFIRMADO' })
            .then(() => {
                cargarTurnos();
            })
            .catch(err => {
                console.error('Error al confirmar turno:', err);
                alert('No se pudo confirmar el turno.');
            });
    };
```

En la renderización del listado de acciones en `MisTurnosMedico.jsx`:
```jsx
                            <div className="turno-card-actions">
                                {turno.estadoReal === 'RESERVADO' ? (
                                    <button
                                        className="action-btn btn-confirm"
                                        title="Confirmar el turno sugerido"
                                        style={{ backgroundColor: '#20c997', color: 'white' }}
                                        onClick={() => handleConfirmarTurno(turno.id)}
                                    >
                                        <FaCheckCircle /> Confirmar Turno
                                    </button>
                                ) : (
                                    <button
                                        className="action-btn btn-done"
                                        title="Registrar que el paciente fue atendido"
                                        onClick={() => abrirModalCompletar(turno)}
                                    >
                                        <FaCheckCircle /> Marcar Realizado
                                    </button>
                                )}
                                ...
```

---

## Plan de Verificación

### Pruebas Manuales
1. Iniciar sesión como Médico.
2. Visualizar la agenda de próximos turnos. Debería aparecer el turno de `cdirie` como "Confirmar Turno" (por estar en estado `RESERVADO`).
3. Presionar "Confirmar Turno". El botón debería cambiar y ahora mostrar "Marcar Realizado" (por haber cambiado a `CONFIRMADO`).
4. Presionar "Marcar Realizado", confirmar y validar que se guarde de forma exitosa sin errores en el backend.
