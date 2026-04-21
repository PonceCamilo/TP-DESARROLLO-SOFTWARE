import app from "./app.js"

const puerto = 3000

app.listen(puerto,  () => {
    console.log("El servidor arranco correctamente en el puerto " + puerto)
})