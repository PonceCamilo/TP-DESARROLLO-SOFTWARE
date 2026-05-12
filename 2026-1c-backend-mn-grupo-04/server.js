import 'dotenv/config'
import app from "./app.js"
import dotenv from "dotenv"
dotenv.config()

import { cargarMuestrasTurnos } from "./index.js"
import connectDB from "./database.js"

const PORT = 3000;
const HOST = 'localhost';

function iniciarServidor() {
    return connectDB()
        //.then(() => cargarMuestrasTurnos())
        .then(() => {
            app.listen(PORT, HOST, () => {
                console.log("El servidor arranco correctamente en el puerto " + PORT)
            })
        })
}

iniciarServidor().catch((error) => {
    console.error("Error al iniciar el servidor:", error.message)
    process.exit(1)
})