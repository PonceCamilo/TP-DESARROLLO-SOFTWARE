import app from "./app.js"
import { cargarMuestrasTurnos } from "./index.js"

const PORT = 3000;
const HOST = 'localhost';

async function iniciarServidor() {
    await cargarMuestrasTurnos()

    app.listen(PORT, HOST, () => {
        console.log("El servidor arranco correctamente en el puerto " + PORT)
    })
}

iniciarServidor().catch((error) => {
    console.error("Error al iniciar el servidor:", error.message)
    process.exit(1)
})