import express from "express"
import router from "./routes/routes.js"
import ErrorHandler from "./middlewares/ErrorHandler.js"
import swaggerJsDoc from 'swagger-jsdoc'
import swaggerUi from 'swagger-ui-express'

const app = express()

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