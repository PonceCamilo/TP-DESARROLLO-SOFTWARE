# Plan de Implementación: Conexión de Pantalla de Inicio de Pacientes (Home) con la API

Este plan detalla los cambios requeridos para conectar la pantalla de inicio (Home) de la vista del paciente con la API del backend. Reemplazaremos el uso de datos locales mockeados (`mockTurnosPaciente`) por llamadas dinámicas a los turnos del paciente logueado que se encuentren en estado `RESERVADO` o `CONFIRMADO`.

---

## Cambios Propuestos

### Componente Frontend

#### [MODIFY] [Home.jsx](file:///c:/Users/cesar/DDSW/2026-C1-DDSW/tpi/2026-1c-frontend-mn-grupo-04/sweet_medical/src/features/home/Home.jsx)
- Importar `useState` y `useEffect` de React.
- Importar `api` desde `../../utils/api`.
- Agregar estados locales para guardar el listado de turnos (`turnos`) y controlar la carga (`cargando`).
- En un hook `useEffect`, llamar a `GET /turnos?paciente=${usuario._id}&limit=100` si `usuario?._id` está definido.
- Filtrar los turnos devueltos para mostrar solo los que tengan estado `RESERVADO` o `CONFIRMADO`.
- Adaptar el mapeo de propiedades para que coincida con las claves esperadas por la interfaz:
  - `id`: `turno.idTurno || turno._id`
  - `medico`: `turno.medico?.nombre || 'Médico'`
  - `especialidad`: `turno.especialidad?.nombre || turno.especialidad || 'General'`
  - `nroAutorizacion`: `(turno.idTurno || turno._id).substring(0, 8).toUpperCase()` (usando los primeros 8 caracteres del identificador como número de autorización representativo)
  - `estado`: `turno.estado`
  - `fecha`: `turno.fechaHoraInicio`
  - `hora`: Formateada como `HH:MM` a partir de `fechaHoraInicio`.
- Mostrar un estado de carga mientras se obtienen los datos y un mensaje informativo si el paciente no cuenta con turnos agendados.

#### [MODIFY] [Home.css](file:///c:/Users/cesar/DDSW/2026-C1-DDSW/tpi/2026-1c-frontend-mn-grupo-04/sweet_medical/src/features/home/Home.css)
- Agregar estilos `.estado-reservado` y `.estado-confirmado` para que los nuevos estados se pinten con los colores correspondientes de la paleta.
- Estilizar el mensaje `.no-turnos-msg` para cuando no hay turnos agendados.

---

## Plan de Verificación

### Pruebas de Compilación
- Ejecutar `npm run build` en el directorio de la aplicación frontend para asegurar que compile de forma limpia sin errores de dependencias o sintaxis.

### Pruebas Manuales
1. Iniciar sesión como Paciente (por ejemplo, con el usuario `cdirie` u otro paciente de prueba).
2. Entrar a la sección de Inicio (Home) y verificar que la sección "Agenda" cargue dinámicamente sus turnos en estado `RESERVADO` o `CONFIRMADO`.
3. Validar que la fecha y hora se formateen y presenten de manera amigable.
4. Validar el mensaje de fallback en caso de no tener ningún turno agendado.
