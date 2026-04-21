import express from "express"
import router from "../routes/router.js"

const app = express()
app.use(express.json())
app.use(router)

app.use((error, _req, res, _next) => {
	const status = error.status || 500
	const message = error.message || "Error inesperado"

	return res.status(status).json({ error: message })
})

export default app