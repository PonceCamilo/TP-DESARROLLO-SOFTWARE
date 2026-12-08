# Plan de Implementación: Habilitar Realización de Turnos Reservados (Backend Fix)

Al intentar marcar un turno reservado como realizado, el backend arroja un error debido a que el validador `validarTurnoRealizable` exige que el turno esté en estado `CONFIRMADO`. Dado que en el frontend actual los turnos pasan directamente de `RESERVADO` a `REALIZADO` sin un estado intermedio de confirmación en la UI, debemos actualizar la validación del backend para que permita realizar turnos que estén tanto en estado `CONFIRMADO` como `RESERVADO`.

---

## Cambios Propuestos

### Componente Backend

#### [MODIFY] [turnosValidator.js](file:///c:/Users/cesar/DDSW/2026-C1-DDSW/tpi/2026-1c-backend-mn-grupo-04/validators/turnosValidator.js)
Modificar el método `validarTurnoRealizable` para aceptar turnos en estado `RESERVADO` o `CONFIRMADO`.

```javascript
    validarTurnoRealizable(estadoTurno){
        if(estadoTurno !== EstadoTurno.CONFIRMADO && estadoTurno !== EstadoTurno.RESERVADO){
            throw new TurnoNoReservadoError("El turno no está en un estado que permita marcarlo como realizado (debe estar RESERVADO o CONFIRMADO)")
        }
    }
```

---

## Plan de Verificación

### Pruebas Automatizadas
- Ejecutar las pruebas del backend con `npm test` para asegurar que todo sigue funcionando correctamente.

### Pruebas Manuales
1. Iniciar sesión como Médico.
2. Ir a "Mis Turnos" y presionar "Marcar Realizado" en el turno de `cdirie`.
3. Validar que la operación se realice correctamente sin alertas de error.
