const t  express = require('express');
const app = express();

app.use('/turnos', require('./routes/turnosRoutes'));
app.use('/medicos', require('./routes/medicosRoutes'));
app.use('/pacientes', require('./routes/pacientesRoutes'));