import express from "express";

const app = express();
app.use(express.json());

app.get("/healthcheck", (req, res) => {
    res.json({
        status: "200",
        message: "Health-check confirmado",
    })
})

const puerto = 3000
app.listen(puerto, () => {
    console.log("El servidor arranco correctamente en el puerto " + puerto)
})