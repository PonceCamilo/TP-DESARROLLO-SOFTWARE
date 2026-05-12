import express from "express"
import router from "./routes/routes.js"
import ErrorHandler from "./middlewares/ErrorHandler.js"

const app = express()

app.use(express.json())
app.use(router)

app.use(ErrorHandler)

export default app