import mongoose from "mongoose"

const connectDB = () => {
    return mongoose.connect(process.env.MONGO_URI)
        .then(() => console.log("MongoDB conectado"))
        .catch((err) => {
            // No finalizar el proceso desde aquí: propagar el error para que el llamador
            // (tests / scripts) decida cómo manejarlo. Esto evita que Jest termine
            // abruptamente cuando la variable de entorno no está configurada.
            console.error("Error de conexion:", err.message)
            return Promise.reject(err)
        })
}

export default connectDB