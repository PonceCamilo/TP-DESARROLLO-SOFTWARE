const ErrorHandler = (error, _req, res, _next) => {
	const status = error.status || 500
	const message = error.message || "Error inesperado"

	return res.status(status).json({ error: message })
}

export default ErrorHandler