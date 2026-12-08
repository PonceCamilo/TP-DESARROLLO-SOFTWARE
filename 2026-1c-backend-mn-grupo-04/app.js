import express from "express"
import cors from "cors"
import router from "./routes/routes.js"
import ErrorHandler from "./middlewares/ErrorHandler.js"
import swaggerJsDoc from 'swagger-jsdoc'
import swaggerUi from 'swagger-ui-express'

const app = express()

// Configurar CORS
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000', 'http://127.0.0.1:3001', 'https://2026-1c-frontend-mn-grupo-04-production.up.railway.app'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-User']
}))

app.use(express.json())
app.use(router)
app.use(ErrorHandler)

export default app

/*const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Sweet Medical API',
            version: '1.0.0',
            description: 'API REST para la gestión de turnos médicos',
        },
        servers:[{ url: 'http://localhost:3000' }],
    },
    apis: ['./routes/*.js'],
}

const swaggerDocs = swaggerJsDoc(swaggerOptions)

app.use(express.json())

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs))

app.use(router)

app.use(ErrorHandler)

export default app*/