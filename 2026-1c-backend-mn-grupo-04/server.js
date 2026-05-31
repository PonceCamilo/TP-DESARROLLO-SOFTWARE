import app from "./app.js"
import dotenv from "dotenv"
dotenv.config()

import { cargarMuestrasTurnos } from "./index.js"
import { MongoDBClient } from "./config/database.js";
//import dns from "node:dns/promises";
//dns.setServers(["1.1.1.1"]);


const PORT = 3000;
const HOST = 'localhost';

/*function iniciarServidor() {
    return cargarMuestrasTurnos().then(() => {
        app.listen(PORT, HOST, () => {
            console.log("El servidor arranco correctamente en el puerto " + PORT)
        })
    })
 */

function iniciarServidor() {

    return MongoDBClient.connect()
        .then(() => {
            console.log("Mongo conectado")

          /*  return cargarMuestrasTurnos()
        })
        .then(() => {
*/
            app.listen(PORT, HOST, () => {
                console.log(
                    "El servidor arrancó correctamente en el puerto " + PORT
                )
            })
        })
}

iniciarServidor().catch((error) => {
    console.error("Error al iniciar el servidor:", error.message)
    process.exit(1)
})