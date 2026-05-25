require("dotenv").config();

const { Pool } = require("pg");
const bcrypt = require("bcryptjs");

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  port: process.env.DB_PORT,
  allowExitOnIdle: true,
});

const registrarUsuario = async ({
  email,
  password,
  rol,
  lenguage,
}) => {

  const passwordEncriptada = bcrypt.hashSync(password);

  const values = [
    email,
    passwordEncriptada,
    rol,
    lenguage,
  ];

  const consulta = `
    INSERT INTO usuarios
    VALUES (DEFAULT, $1, $2, $3, $4)
    RETURNING *
  `;

  const { rows } = await pool.query(consulta, values);

  return rows[0];
};

const verificarCredenciales = async (email, password) => {

  const values = [email];

  const consulta = `
    SELECT *
    FROM usuarios
    WHERE email = $1
  `;

  const {
    rows: [usuario],
    rowCount,
  } = await pool.query(consulta, values);

  if (!rowCount) {
    throw {
      code: 401,
      message: "Email o contraseña incorrecta",
    };
  }

  const passwordEncriptada = usuario.password;

  const passwordCorrecta = bcrypt.compareSync(
    password,
    passwordEncriptada
  );

  if (!passwordCorrecta) {
    throw {
      code: 401,
      message: "Email o contraseña incorrecta",
    };
  }

  return usuario;
};

const obtenerUsuarioPorEmail = async (email) => {

  const values = [email];

  const consulta = `
    SELECT id, email, rol, lenguage
    FROM usuarios
    WHERE email = $1
  `;

  const { rows } = await pool.query(consulta, values);

  return rows[0];
};

module.exports = {
  registrarUsuario,
  verificarCredenciales,
  obtenerUsuarioPorEmail,
};