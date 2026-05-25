require("dotenv").config();

const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const {
  registrarUsuario,
  verificarCredenciales,
  obtenerUsuarioPorEmail,
} = require("./consultas");

const reportarConsultas = require("./middlewares/reportes");
const verificarToken = require("./middlewares/verificarToken");

const app = express();

app.use(cors());
app.use(express.json());
app.use(reportarConsultas);



// RUTA RAÍZ
app.get("/", (req, res) => {
  res.send("API Soft Jobs funcionando");
});



// REGISTRO
app.post("/usuarios", async (req, res) => {

  try {

    const usuario = req.body;

    await registrarUsuario(usuario);

    res.status(201).send("Usuario creado con éxito");

  } catch (error) {

    console.error(error);

    res.status(error.code || 500).send(error.message || error);

  }
});



// LOGIN
app.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;

    await verificarCredenciales(email, password);

    const token = jwt.sign(
      { email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.send(token);

  } catch (error) {

    console.error(error);

    res.status(error.code || 500).send(error.message || error);

  }
});



// OBTENER USUARIO
app.get("/usuarios", verificarToken, async (req, res) => {

  try {

    const email = req.email;

    const usuario = await obtenerUsuarioPorEmail(email);

    res.json(usuario);

  } catch (error) {

    console.error(error);

    res.status(error.code || 500).send(error.message || error);

  }
});



// RUTA NO ENCONTRADA
app.use((req, res) => {
  res.status(404).send("Ruta no encontrada");
});



const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor encendido en puerto ${PORT}`);
});