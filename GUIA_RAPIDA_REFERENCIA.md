# 📚 Guía Rápida de Referencia - Conexión Frontend-Backend

## 🚀 INICIO RÁPIDO

### Para desarrolladores que trabajan por primera vez

#### 1. **Instalar dependencias**
```bash
# En frontend
cd 2026-1c-frontend-mn-grupo-04/sweet_medical
npm install

# En backend
cd ../../2026-1c-backend-mn-grupo-04
npm install
```

#### 2. **Configurar variables de entorno**
```bash
# Frontend: Ya creado en .env.local
REACT_APP_API_URL=http://localhost:3000

# Backend: Usar el .env existente
MONGODB_URI=mongodb+srv://...
PORT=3000
```

#### 3. **Iniciar servicios**
```bash
# Terminal 1 - Backend
npm start (en backend)

# Terminal 2 - Frontend
npm start (en frontend)
```

---

## 📁 ESTRUCTURA DE ARCHIVOS NUEVOS

```
Frontend:
├── src/
│   ├── utils/
│   │   └── api.js (✏️ MODIFICADO - Mejorado)
│   ├── services/
│   │   └── turnosService.js (✨ NUEVO)
│   ├── config/
│   │   └── apiConfig.js (✨ NUEVO)
│   ├── context/
│   │   └── AuthContext.jsx (✨ NUEVO)
│   ├── features/
│   │   ├── busqueda/
│   │   │   └── Busqueda.jsx (✏️ MODIFICADO)
│   │   └── preseleccion/
│   │       └── Preseleccion.jsx (✏️ MODIFICADO)
│   └── App.jsx (✏️ MODIFICADO)
└── .env.local (✨ NUEVO)

Backend:
├── app.js (✏️ MODIFICADO - CORS agregado)
└── package.json (✏️ MODIFICADO - cors añadido)
```

---

## 🔌 CÓMO USAR LA API

### Ejemplo 1: Obtener turnos disponibles (en Busqueda.jsx)
```javascript
import turnosService from '../../services/turnosService.js';

// En useEffect o manejador de eventos
turnosService.obtenerTurnosDisponibles()
  .then(turnos => {
    console.log('Turnos cargados:', turnos);
    setTurnos(turnos);
  })
  .catch(err => {
    console.error('Error:', err);
    setError(err.message);
  });
```

### Ejemplo 2: Reservar múltiples turnos (en Preseleccion.jsx)
```javascript
import turnosService from '../../services/turnosService.js';

const handleReserva = async (turnoIds) => {
  try {
    const resultado = await turnosService.reservarMultiples(turnoIds);
    console.log('Reserva exitosa:', resultado);
  } catch (err) {
    console.error('Error en reserva:', err);
  }
};
```

### Ejemplo 3: Usar autenticación (Context)
```javascript
import { useAuth } from '../context/AuthContext.jsx';

function MiComponente() {
  const { usuario, autenticado, login, logout } = useAuth();

  if (!autenticado) {
    return <div>Por favor, inicia sesión</div>;
  }

  return <div>Bienvenido, {usuario.nombre}</div>;
}
```

---

## 🛠️ MÉTODOS DISPONIBLES EN `turnosService`

```javascript
// Obtener turnos disponibles con filtros opcionales
await turnosService.obtenerTurnosDisponibles(filtros);
// → Array de turnos

// Obtener un turno específico
await turnosService.obtenerTurnoPorId(id);
// → Objeto turno

// Reservar un turno individual
await turnosService.reservarTurno(id, { paciente: {...} });
// → Objeto turno actualizado

// Reservar múltiples turnos
await turnosService.reservarMultiples([id1, id2, id3]);
// → Array de turnos reservados

// Cancelar un turno
await turnosService.cancelarTurnoSinMotivo(id);
// → Objeto turno cancelado
```

---

## 🔐 MANEJO DE ERRORES

### Errores comunes y cómo tratarlos

```javascript
try {
  const data = await turnosService.obtenerTurnosDisponibles();
} catch (error) {
  // Error de red
  if (!error.response) {
    console.error('No hay conexión con el servidor');
  }
  
  // Error 401 - No autorizado
  else if (error.response?.status === 401) {
    console.error('Sesión expirada');
    logout();
  }
  
  // Error 404 - No encontrado
  else if (error.response?.status === 404) {
    console.error('Recurso no encontrado');
  }
  
  // Error 500 - Servidor
  else if (error.response?.status === 500) {
    console.error('Error del servidor');
  }
  
  // Mensaje específico del servidor
  else {
    const mensaje = error.response?.data?.message || error.message;
    console.error('Error:', mensaje);
  }
}
```

---

## 📊 FLUJO DE UNA RESERVA

```
Usuario hace clic en "Preseleccionar"
    ↓
Busqueda.jsx agrega turno a estado local
    ↓
Usuario navega a /preseleccion
    ↓
Preseleccion.jsx muestra turnos seleccionados
    ↓
Usuario hace clic en "Solicitar turnos"
    ↓
handleConfirmar() llama a turnosService.reservarMultiples()
    ↓
turnosService hace PATCH a /turnos/{id} para cada turno
    ↓
API responde con turnos actualizados
    ↓
Se limpia preselección y navega a /
    ↓
Se muestra alerta de confirmación
```

---

## 🧪 TESTING

### Verificar que todo funciona

1. **Frontend conecta con backend:**
   - Abrir DevTools (F12)
   - Ir a Network
   - Hacer clic en "Buscar turnos"
   - Verificar que se hace una request GET a `/turnos`

2. **Errores visibles:**
   - En Console deberías ver logs de errores si algo falla
   - Los mensajes de error aparecen en pantalla

3. **LocalStorage:**
   - Abrir DevTools → Application → Local Storage
   - Verificar que exista `authToken` si está autenticado
   - Verificar que no haya `nombreUsuarioValido` (ese era el error)

---

## ⚠️ PROBLEMAS COMUNES Y SOLUCIONES

| Problema | Solución |
|----------|----------|
| CORS Error | Verificar que backend tiene cors configurado en app.js |
| 404 Not Found | Verificar que la URL en .env.local es correcta |
| Timeout | Aumentar timeout en api.js (default 10s) |
| 401 Unauthorized | Verificar que token está siendo enviado en Authorization header |
| Sesión perdida | Verificar localStorage en DevTools |

---

## 📝 PRÓXIMOS PASOS

1. **Implementar Login:**
   - Crear componente Login.jsx
   - Recibir token del backend
   - Almacenarlo en localStorage
   - useAuth para proteger rutas

2. **Validación de entrada:**
   - Validar datos antes de enviar al backend
   - Usar librería como `zod` o `yup`

3. **Manejo de estados complejos:**
   - Considerar Redux o Zustand si crece la complejidad
   - Actualmente usa useState que está bien para el proyecto actual

---

## 📞 CONTACTO Y AYUDA

Si tienes problemas:
1. Revisa la consola (DevTools F12)
2. Revisa Network tab para ver requests/responses
3. Verifica .env.local tiene la URL correcta
4. Asegúrate que backend está corriendo en puerto 3000


