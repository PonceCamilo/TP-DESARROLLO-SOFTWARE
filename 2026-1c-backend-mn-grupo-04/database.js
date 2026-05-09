import mongoose from "mongoose"

const connectDB = () => {
    return mongoose.connect(process.env.MONGO_URI)
        .then(() => console.log("MongoDB conectado"))
        .catch((err) => {
            console.error("Error de conexion:", err.message)
            process.exit(1)
        })
}

export default connectDB